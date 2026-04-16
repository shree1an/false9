-- Clear dev data so NOT NULL columns can be added safely
DELETE FROM "Booking";
DELETE FROM "Slot";

-- DropIndex
DROP INDEX "Booking_userId_slotId_key";

-- AlterTable
ALTER TABLE "Booking" ADD COLUMN "bookingDate" DATE NOT NULL;

-- AlterTable
ALTER TABLE "Slot" ADD COLUMN     "dayOfWeek" INTEGER NOT NULL,
ALTER COLUMN "startTime" SET DATA TYPE TEXT,
ALTER COLUMN "endTime" SET DATA TYPE TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Booking_slotId_bookingDate_key" ON "Booking"("slotId", "bookingDate");