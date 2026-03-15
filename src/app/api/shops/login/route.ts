import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(req: Request) {
  try {
    const { loginId, password } = await req.json();

    const shop = await prisma.shop.findUnique({
      where: { loginId }
    });

    if (!shop || shop.password !== password) {
      return NextResponse.json({ error: "IDまたはパスワードが正しくありません" }, { status: 401 });
    }

    // 認証成功
    return NextResponse.json({ 
      success: true, 
      shopName: shop.name,
      shopId: shop.id 
    });
  } catch (error) {
    return NextResponse.json({ error: "認証エラー" }, { status: 500 });
  }
}