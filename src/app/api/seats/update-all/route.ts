import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { seats } = body;

    if (!seats || !Array.isArray(seats)) {
      return NextResponse.json({ error: 'Invalid data' }, { status: 400 });
    }

    // Prismaのトランザクションを使って全座席を一括更新
    // 各座席のIDに基づいて座標(x, y)を書き換えます
    await prisma.$transaction(
      seats.map((seat: any) =>
        prisma.seat.update({
          where: { id: seat.id },
          data: { 
            x: Math.round(seat.x), 
            y: Math.round(seat.y) 
          },
        })
      )
    );

    return NextResponse.json({ success: true, message: 'Layout saved' });
  } catch (error) {
    console.error('Save Error:', error);
    return NextResponse.json({ error: 'Failed to update layout' }, { status: 500 });
  }
}