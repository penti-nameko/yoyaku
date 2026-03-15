import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
  const { seatId, userId } = await req.json();

  try {
    const result = await prisma.$transaction(async (tx) => {
      const seat = await tx.seat.findUnique({ where: { id: seatId } });

      if (!seat || seat.status !== 'available') {
        throw new Error('この座席は既に予約されています。');
      }

      await tx.seat.update({
        where: { id: seatId },
        data: { status: 'booked' },
      });

      return await tx.reservation.create({
        data: { seatId, userId },
      });
    });

    return NextResponse.json({ success: true, data: result });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 400 });
  }
}