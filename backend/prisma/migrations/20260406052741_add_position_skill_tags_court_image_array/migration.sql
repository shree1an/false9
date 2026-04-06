-- CreateEnum
CREATE TYPE "Position" AS ENUM ('FW', 'WG', 'LW', 'RW', 'DF', 'FGK', 'GK');

-- AlterTable
ALTER TABLE "Court" ADD COLUMN     "courtImage" TEXT[];

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "position" "Position"[],
ADD COLUMN     "skillTags" TEXT[];
