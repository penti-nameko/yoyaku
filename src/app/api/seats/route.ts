import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const shopId = searchParams.get('shopId');
  if (!shopId) return NextResponse.json({ error: "Shop ID required" }, { status: 400 });

  const seats = await prisma.seat.findMany({
    where: { shopId: shopId }
  });
  return NextResponse.json(seats);
}

export async function POST(req: Request) {
  try {
    const { shopId, seats } = await req.json();
    if (!shopId) return NextResponse.json({ error: "Shop ID required" }, { status: 400 });

    // トランザクション：現在の店舗の席を一度消して、新しい配置で作り直す
    await prisma.$transaction([
      prisma.seat.deleteMany({ where: { shopId: shopId } }),
      prisma.seat.createMany({
        data: seats.map((s: any) => ({
          shopId: shopId,
          code: s.code || "席",
          x: Math.round(s.x),
          y: Math.round(s.y),
          type: s.type || "TABLE",
          status: s.status || "AVAILABLE",
        })),
      }),
    ]);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("座席保存エラー:", error);
    return NextResponse.json({ error: "保存失敗" }, { status: 500 });
  }
}