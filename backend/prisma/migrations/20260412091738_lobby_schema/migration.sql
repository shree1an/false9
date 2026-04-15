/*
  Warnings:

  - You are about to drop the column `position` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `skillTags` on the `User` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "MatchStatus" AS ENUM ('WAITING', 'FULL', 'CONFIRMED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "Team" AS ENUM ('ALPHA', 'BRAVO');

-- CreateEnum
CREATE TYPE "MatchPlayerStatus" AS ENUM ('JOINED', 'LEFT', 'CONFIRMED');

-- AlterTable
ALTER TABLE "User" DROP COLUMN "position",
DROP COLUMN "skillTags";

-- DropEnum
DROP TYPE "Position";

-- CreateTable
CREATE TABLE "Match" (
    "matchId" SERIAL NOT NULL,
    "hostId" INTEGER NOT NULL,
    "status" "MatchStatus" NOT NULL DEFAULT 'WAITING',
    "maxPlayers" INTEGER NOT NULL,
    "currentPlayers" INTEGER NOT NULL DEFAULT 1,
    "slotId" INTEGER,
    "joinCode" TEXT,
    "isPrivate" BOOLEAN NOT NULL DEFAULT false,
    "isSquadMatch" BOOLEAN NOT NULL DEFAULT false,
    "squadAId" INTEGER,
    "squadBId" INTEGER,
    "winnerTeam" "Team",
    "winnerSquadId" INTEGER,
    "scoreAlpha" INTEGER,
    "scoreBravo" INTEGER,
    "isResultUpdated" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Match_pkey" PRIMARY KEY ("matchId")
);

-- CreateTable
CREATE TABLE "MatchPlayer" (
    "id" SERIAL NOT NULL,
    "matchId" INTEGER NOT NULL,
    "userId" INTEGER NOT NULL,
    "team" "Team" NOT NULL,
    "position" INTEGER NOT NULL,
    "status" "MatchPlayerStatus" NOT NULL DEFAULT 'JOINED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MatchPlayer_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Match_joinCode_key" ON "Match"("joinCode");

-- CreateIndex
CREATE UNIQUE INDEX "MatchPlayer_matchId_position_key" ON "MatchPlayer"("matchId", "position");

-- AddForeignKey
ALTER TABLE "Match" ADD CONSTRAINT "Match_hostId_fkey" FOREIGN KEY ("hostId") REFERENCES "User"("userId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Match" ADD CONSTRAINT "Match_slotId_fkey" FOREIGN KEY ("slotId") REFERENCES "Slot"("slotId") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Match" ADD CONSTRAINT "Match_squadAId_fkey" FOREIGN KEY ("squadAId") REFERENCES "Squad"("squadId") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Match" ADD CONSTRAINT "Match_squadBId_fkey" FOREIGN KEY ("squadBId") REFERENCES "Squad"("squadId") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MatchPlayer" ADD CONSTRAINT "MatchPlayer_matchId_fkey" FOREIGN KEY ("matchId") REFERENCES "Match"("matchId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MatchPlayer" ADD CONSTRAINT "MatchPlayer_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("userId") ON DELETE RESTRICT ON UPDATE CASCADE;
