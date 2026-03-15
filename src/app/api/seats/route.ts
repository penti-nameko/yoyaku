import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET() {
  const seats = await prisma.seat.findMany();
  return NextResponse.json(seats);
}

export async function POST(req: Request) {
  try {
    const { seats } = await req.json();
    // 全削除してから、現在の画面の状態を全登録する（トランザクション）
    await prisma.$transaction([
      prisma.seat.deleteMany({}),
      prisma.seat.createMany({
        data: seats.map((s: any) => ({
          code: s.code || "無名",
          x: Math.round(s.x),
          y: Math.round(s.y),
          type: s.type,
          status: s.status || 'AVAILABLE',
        })),
      }),
    ]);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: '保存失敗' }, { status: 500 });
  }
}