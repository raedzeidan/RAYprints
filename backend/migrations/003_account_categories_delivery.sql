-- Additive migration: preserve all accounts, orders, prices and products.
CREATE TABLE IF NOT EXISTS app_settings (
 singleton boolean PRIMARY KEY DEFAULT true CHECK(singleton),
 delivery_amman_fils integer NOT NULL DEFAULT 2000 CHECK(delivery_amman_fils BETWEEN 0 AND 10000000),
 delivery_outside_fils integer NOT NULL DEFAULT 3000 CHECK(delivery_outside_fils BETWEEN 0 AND 10000000),
 updated_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO app_settings(singleton) VALUES(true) ON CONFLICT DO NOTHING;
CREATE TABLE IF NOT EXISTS categories (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 name text NOT NULL UNIQUE CHECK(length(btrim(name)) BETWEEN 1 AND 70),
 image text NOT NULL DEFAULT '',
 prep_days integer NOT NULL DEFAULT 7 CHECK(prep_days BETWEEN 0 AND 365),
 position integer NOT NULL DEFAULT 100,
 is_default boolean NOT NULL DEFAULT false,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS categories_single_default_idx ON categories(is_default) WHERE is_default;
INSERT INTO categories(name,image,prep_days,position,is_default)
SELECT name,image,prep_days,position,is_default FROM (VALUES
 ('أطقم بيبي','/assets/dc95dec65a82cc9e.png',7,1,false),
 ('باكيج عبادة','/assets/e72a70e9cf9c3249.png',4,2,false),
 ('توزيعات','/assets/08b80904cdc936df.png',10,3,false),
 ('أكواب مطبوعة','/assets/0478815a8424b4ee.png',7,4,false),
 ('تيشيرتات مطبوعة','',7,5,false),
 ('هودي مطبوع','',7,6,false),
 ('أخرى','',7,7,true)
) AS seed(name,image,prep_days,position,is_default) WHERE NOT EXISTS(SELECT 1 FROM categories)
ON CONFLICT(name) DO NOTHING;
-- Import any legacy category values instead of losing their product links.
INSERT INTO categories(name) SELECT DISTINCT category FROM products WHERE length(btrim(category)) BETWEEN 1 AND 70 ON CONFLICT(name) DO NOTHING;
INSERT INTO categories(name) SELECT DISTINCT item->>'category' FROM orders CROSS JOIN LATERAL jsonb_array_elements(items) item WHERE length(btrim(item->>'category')) BETWEEN 1 AND 70 AND NOT (item ? 'category_id') ON CONFLICT(name) DO NOTHING;
ALTER TABLE products ADD COLUMN IF NOT EXISTS category_id uuid REFERENCES categories(id);
UPDATE products p SET category_id=c.id FROM categories c WHERE p.category_id IS NULL AND p.category=c.name;
UPDATE products SET category_id=(SELECT id FROM categories WHERE is_default) WHERE category_id IS NULL;
CREATE INDEX IF NOT EXISTS products_category_id_idx ON products(category_id);
-- Preserve historical labels and every financial field; only add the immutable category reference.
UPDATE orders o SET items=(SELECT jsonb_agg(CASE WHEN c.id IS NOT NULL AND NOT (item ? 'category_id') THEN item||jsonb_build_object('category_id',c.id) ELSE item END ORDER BY ord)
 FROM jsonb_array_elements(o.items) WITH ORDINALITY AS a(item,ord) LEFT JOIN categories c ON c.name=item->>'category')
 WHERE EXISTS(SELECT 1 FROM jsonb_array_elements(o.items) item WHERE NOT (item ? 'category_id'));
