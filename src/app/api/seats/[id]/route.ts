import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> } // paramsをPromiseとして定義
) {
  // 1. params を await して id を取り出す
  const { id: idStr } = await context.params;
  const id = parseInt(idStr);

  // 2. リクエストボディを取得
  const { type, status, x, y } = await request.json();

  // 3. DBを更新 (undefinedの項目は無視されるので安心してください)
  try {
    const updatedSeat = await prisma.seat.update({
      where: { id },
      data: {
        ...(type !== undefined && { type }),
        ...(status !== undefined && { status }),
        ...(x !== undefined && { x }),
        ...(y !== undefined && { y }),
      },
    });

    return NextResponse.json(updatedSeat);
  } catch (error) {
    console.error("Update error:", error);
    return NextResponse.json({ error: "Failed to update seat" }, { status: 500 });
  }
}