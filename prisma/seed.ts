import { PrismaClient } from '@prisma/client'
import fs from 'fs'

const prisma = new PrismaClient()

async function main() {
  const config = JSON.parse(fs.readFileSync('./seats-config.json', 'utf-8'))
  
  console.log('設定ファイルから座席を同期中...')

  for (const s of config) {
    await prisma.seat.upsert({
      where: { code: s.code },
      update: { x: s.x, y: s.y, type: s.type },
      create: { ...s, status: 'available' },
    })
  }
  console.log('同期完了！')
}

main().catch(e => console.error(e)).finally(() => prisma.$disconnect())