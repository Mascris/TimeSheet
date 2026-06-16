-- Run this once against your local database:
-- psql "$DATABASE_URL" -f scripts/migrate-email-confirmation.sql

ALTER TABLE auth.users ADD COLUMN IF NOT EXISTS email_confirmed_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE auth.users ADD COLUMN IF NOT EXISTS confirmation_token TEXT;
ALTER TABLE auth.users ADD COLUMN IF NOT EXISTS confirmation_sent_at TIMESTAMP WITH TIME ZONE;

-- Keep existing accounts usable after enabling email confirmation
UPDATE auth.users
SET email_confirmed_at = NOW()
WHERE email_confirmed_at IS NULL AND confirmation_token IS NULL;
