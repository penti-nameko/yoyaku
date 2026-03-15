/*
  Warnings:

  - The primary key for the `Seat` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `updatedAt` on the `Seat` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "Seat_code_key";

-- AlterTable
ALTER TABLE "Seat" DROP CONSTRAINT "Seat_pkey",
DROP COLUMN "updatedAt",
ALTER COLUMN "id" DROP DEFAULT,
ALTER COLUMN "id" SET DATA TYPE TEXT,
ALTER COLUMN "status" DROP DEFAULT,
ALTER COLUMN "type" DROP DEFAULT,
ADD CONSTRAINT "Seat_pkey" PRIMARY KEY ("id");
DROP SEQUENCE "Seat_id_seq";

-- CreateTable
CREATE TABLE "Waiting" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "partySize" INTEGER NOT NULL,
    "prefType" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Waiting_pkey" PRIMARY KEY ("id")
);
