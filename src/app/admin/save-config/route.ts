import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import fs from 'fs';
import path from 'path';

export async function POST() {
  const seats = await prisma.seat.findMany({ orderBy: { id: 'asc' } });
  
  // JSON用にデータを整形
  const config = seats.map(s => ({
    code: s.code,
    x: s.x,
    y: s.y,
    type: s.type
  }));

  const filePath = path.join(process.cwd(), 'seats-config.json');
  fs.writeFileSync(filePath, JSON.stringify(config, null, 2));

  return NextResponse.json({ message: 'Saved to config file!' });
}