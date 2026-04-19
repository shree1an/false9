-- AlterTable
ALTER TABLE "Arena" ADD COLUMN     "bannerImage" TEXT,
ADD COLUMN     "basePricing" DOUBLE PRECISION,
ADD COLUMN     "cancellationRule" TEXT DEFAULT 'flexible',
ADD COLUMN     "email" TEXT,
ADD COLUMN     "isPeakPricingActive" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "peakPricing" DOUBLE PRECISION,
ALTER COLUMN "arenaPhone" SET DATA TYPE TEXT;
