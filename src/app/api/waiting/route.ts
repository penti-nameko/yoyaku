import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// 1. 待機リストの取得 (status が WAITING のものだけを返す)
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const shopId = searchParams.get('shopId');

    if (!shopId) {
      return NextResponse.json({ error: "shopIdが必要です" }, { status: 400 });
    }

    const waiting = await prisma.waiting.findMany({
      where: { 
        shopId: shopId,
        status: 'WAITING' // 案内済みの人は除外して取得
      },
      orderBy: { createdAt: 'asc' }
    });
    return NextResponse.json(waiting);
  } catch (e) {
    return NextResponse.json({ error: "取得失敗" }, { status: 500 });
  }
}

// 2. 新規受付 (即案内ロジック付き)
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { shopId, name, prefType, partySize } = body;

    // 本日の整理券番号を生成
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const count = await prisma.waiting.count({
      where: { 
        shopId, 
        createdAt: { gte: today } 
      }
    });
    const ticketNumber = count + 1;

    // 待ちが0の場合の即案内判定
    const waitingCount = await prisma.waiting.count({ 
      where: { shopId, status: 'WAITING' } 
    });
    
    let finalStatus = 'WAITING';
    if (waitingCount === 0) {
      const availableSeats = await prisma.seat.findMany({
        where: { shopId, status: 'AVAILABLE' }
      });
      // 簡易判定: 空席があれば即案内(COMPLETED)
      if (availableSeats.length > 0) {
        if (prefType === 'ANY' || availableSeats.some(s => s.type === prefType)) {
          finalStatus = 'COMPLETED';
        }
      }
    }

    const entry = await prisma.waiting.create({
      data: {
        shopId,
        name,
        prefType,
        partySize: Number(partySize),
        number: ticketNumber,
        status: finalStatus
      }
    });

    return NextResponse.json(entry);
  } catch (e) {
    console.error("受付POSTエラー:", e);
    return NextResponse.json({ error: "登録失敗" }, { status: 500 });
  }
}

// 3. ステータス更新 (案内完了・キャンセルの処理)
export async function PATCH(req: Request) {
  try {
    const { id, status } = await req.json();

    if (!id || !status) {
      return NextResponse.json({ error: "idとstatusが必要です" }, { status: 400 });
    }

    // ここで DB の status を 'COMPLETED' や 'CANCELLED' に書き換える
    const updated = await prisma.waiting.update({
      where: { id: id },
      data: { status: status }
    });

    return NextResponse.json({ success: true, updated });
  } catch (e) {
    console.error("ステータス更新エラー:", e);
    return NextResponse.json({ error: "更新失敗" }, { status: 500 });
  }
}