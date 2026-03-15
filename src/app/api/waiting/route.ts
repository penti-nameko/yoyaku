import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// 待ちリストの取得
export async function GET() {
  try {
    const waiting = await prisma.waiting.findMany({
      where: { status: 'WAITING' },
      orderBy: { createdAt: 'asc' }
    });
    return NextResponse.json(waiting);
  } catch (e) {
    return NextResponse.json({ error: "取得失敗" }, { status: 500 });
  }
}

// 新規受付（受付画面から呼ばれる）
export async function POST(req: Request) {
  try {
    const { name, prefType, partySize } = await req.json();
    
    const newEntry = await prisma.waiting.create({
      data: {
        name: name,
        prefType: prefType,
        partySize: Number(partySize),
        status: 'WAITING'
      }
    });
    
    return NextResponse.json(newEntry);
  } catch (e) {
    console.error("DB保存エラー:", e);
    return NextResponse.json({ error: "登録失敗" }, { status: 500 });
  }
}

// 案内完了（管理画面で案内ボタンを押した時に呼ばれる）
export async function PATCH(req: Request) {
  try {
    const { id } = await req.json();
    await prisma.waiting.update({
      where: { id: id },
      data: { status: 'COMPLETED' }
    });
    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json({ error: "更新失敗" }, { status: 500 });
  }
}