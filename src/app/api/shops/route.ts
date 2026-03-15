import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(req: Request) {
  try {
    const { name, loginId, password } = await req.json();

    // IDの重複チェック
    const existing = await prisma.shop.findUnique({ where: { loginId } });
    if (existing) {
      return NextResponse.json({ error: "このログインIDは既に使用されています" }, { status: 400 });
    }

    const newShop = await prisma.shop.create({
      data: {
        name,
        loginId,
        password, // 本番運用ではハッシュ化を推奨
      }
    });

    return NextResponse.json({ success: true, shopId: newShop.loginId });
  } catch (error) {
    return NextResponse.json({ error: "登録に失敗しました" }, { status: 500 });
  }
}