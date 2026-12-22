DO $$ BEGIN
  CREATE TYPE "PropertyOrientation" AS ENUM ('Sale', 'Rent', 'Lease');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE "Property"
  ADD COLUMN IF NOT EXISTS "orientation" "PropertyOrientation" NOT NULL DEFAULT 'Rent';
