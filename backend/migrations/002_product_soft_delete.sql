ALTER TABLE products ADD COLUMN IF NOT EXISTS deleted_at timestamptz;
CREATE INDEX IF NOT EXISTS products_live_idx ON products(created_at DESC) WHERE deleted_at IS NULL;
