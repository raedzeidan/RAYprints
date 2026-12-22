CREATE TABLE IF NOT EXISTS owners (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), username text UNIQUE NOT NULL,
 display_name text NOT NULL, password_hash text NOT NULL, must_change_password boolean NOT NULL DEFAULT true,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS sessions (
 token_hash text PRIMARY KEY, owner_id uuid NOT NULL REFERENCES owners(id) ON DELETE CASCADE,
 expires_at timestamptz NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS login_attempts (
 username text PRIMARY KEY, window_started timestamptz NOT NULL DEFAULT now(), attempts integer NOT NULL DEFAULT 1
);
CREATE TABLE IF NOT EXISTS products (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL, category text NOT NULL,
 description text NOT NULL DEFAULT '', color text NOT NULL DEFAULT '', image text NOT NULL DEFAULT '',
 cost_fils integer NOT NULL CHECK(cost_fils >= 0), price_fils integer NOT NULL CHECK(price_fils >= 0),
 prep_days integer NOT NULL CHECK(prep_days BETWEEN 0 AND 365), delivery_included boolean NOT NULL DEFAULT false,
 active boolean NOT NULL DEFAULT true, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS orders (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), number bigint GENERATED ALWAYS AS IDENTITY UNIQUE,
 customer text NOT NULL, phone text NOT NULL, governorate text NOT NULL, area text NOT NULL, address text NOT NULL,
 confirmed_date date NOT NULL DEFAULT (now() AT TIME ZONE 'Asia/Amman')::date,
 due_date date NOT NULL CHECK(due_date >= confirmed_date),
 status text NOT NULL DEFAULT 'new' CHECK(status IN ('new','progress','ready','courier','delivered')),
 items jsonb NOT NULL CHECK(jsonb_typeof(items)='array' AND jsonb_array_length(items)>0),
 subtotal_fils integer NOT NULL CHECK(subtotal_fils >= 0), cost_fils integer NOT NULL CHECK(cost_fils >= 0),
 discount_fils integer NOT NULL DEFAULT 0 CHECK(discount_fils BETWEEN 0 AND subtotal_fils),
 delivery_fils integer NOT NULL DEFAULT 0 CHECK(delivery_fils >= 0),
 deposit_fils integer NOT NULL DEFAULT 0 CHECK(deposit_fils BETWEEN 0 AND subtotal_fils-discount_fils+delivery_fils),
 notes text NOT NULL DEFAULT '', timeline jsonb NOT NULL DEFAULT '[]',
 deleted_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS orders_status_due_idx ON orders(status,due_date) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS orders_phone_idx ON orders(phone) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS product_category_idx ON products(category);
CREATE INDEX IF NOT EXISTS session_owner_idx ON sessions(owner_id);
