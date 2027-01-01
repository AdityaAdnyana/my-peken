-- AlterTable
ALTER TABLE "user_addresses" ADD COLUMN     "courier_note" TEXT,
ALTER COLUMN "label" DROP NOT NULL;

-- CreateIndex
CREATE INDEX "user_addresses_user_id_created_at_idx" ON "user_addresses"("user_id", "created_at");
