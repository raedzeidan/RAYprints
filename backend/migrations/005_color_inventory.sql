-- Additive and idempotent. Existing quantities and orders are not rewritten.
-- color_stock is NULL for legacy or colorless products. Its entries have stable
-- ids, so cancellation restores the exact color, not another color's stock.
ALTER TABLE products ADD COLUMN IF NOT EXISTS stock_quantity integer CHECK(stock_quantity >= 0);
ALTER TABLE orders ADD COLUMN IF NOT EXISTS stock_reserved jsonb NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE products ADD COLUMN IF NOT EXISTS color_stock jsonb CHECK(color_stock IS NULL OR jsonb_typeof(color_stock)='array');
ALTER TABLE orders ADD COLUMN IF NOT EXISTS color_stock_reserved jsonb NOT NULL DEFAULT '[]'::jsonb;
-- RAY_STATEMENT
CREATE OR REPLACE FUNCTION public.ray_reserve_stock() RETURNS trigger LANGUAGE plpgsql AS $function$
DECLARE r record; line record; p record; v record; variants jsonb; available integer; idx integer; reserved jsonb;
BEGIN
 IF TG_OP='INSERT' THEN
  NEW.stock_reserved='{}'::jsonb;
  NEW.color_stock_reserved='[]'::jsonb;
  FOR r IN SELECT (i->>'product_id')::uuid AS pid,sum((i->>'quantity')::integer)::integer AS qty
   FROM jsonb_array_elements(NEW.items) i GROUP BY 1 ORDER BY 1
  LOOP
   SELECT stock_quantity,color_stock INTO p FROM products WHERE id=r.pid AND active AND deleted_at IS NULL FOR UPDATE;
   IF NOT FOUND THEN RAISE EXCEPTION 'RAY_STOCK_UNAVAILABLE' USING ERRCODE='P0001'; END IF;
   IF p.color_stock IS NOT NULL THEN
    variants=p.color_stock;
    FOR line IN SELECT lower(btrim(coalesce(i->>'color',''))) AS color_key,sum((i->>'quantity')::integer)::integer AS qty
     FROM jsonb_array_elements(NEW.items) i WHERE (i->>'product_id')::uuid=r.pid GROUP BY 1 ORDER BY 1
    LOOP
     SELECT x.value AS data,(x.ordinality-1)::integer AS index INTO v
     FROM jsonb_array_elements(variants) WITH ORDINALITY x(value,ordinality)
     WHERE lower(btrim(x.value->>'color'))=line.color_key LIMIT 1;
     IF NOT FOUND OR line.color_key='' THEN RAISE EXCEPTION 'RAY_COLOR_REQUIRED' USING ERRCODE='P0001'; END IF;
     available=(v.data->>'quantity')::integer;
     IF available<line.qty THEN RAISE EXCEPTION 'RAY_COLOR_STOCK_UNAVAILABLE' USING ERRCODE='P0001'; END IF;
     variants=jsonb_set(variants,ARRAY[v.index::text,'quantity'],to_jsonb(available-line.qty));
     NEW.color_stock_reserved=NEW.color_stock_reserved||jsonb_build_array(jsonb_build_object('product_id',r.pid,'id',v.data->>'id','color',v.data->>'color','quantity',line.qty));
    END LOOP;
    UPDATE products SET color_stock=variants,stock_quantity=stock_quantity-r.qty,updated_at=now() WHERE id=r.pid;
   ELSIF p.stock_quantity IS NOT NULL THEN
    IF p.stock_quantity<r.qty THEN RAISE EXCEPTION 'RAY_STOCK_UNAVAILABLE' USING ERRCODE='P0001'; END IF;
    UPDATE products SET stock_quantity=stock_quantity-r.qty,updated_at=now() WHERE id=r.pid;
    NEW.stock_reserved=NEW.stock_reserved||jsonb_build_object(r.pid::text,r.qty);
   END IF;
  END LOOP;
 ELSIF OLD.deleted_at IS NULL AND NEW.deleted_at IS NOT NULL AND OLD.status<>'delivered' THEN
  -- Lock product rows in one consistent order even when restoring a mixed order.
  FOR r IN SELECT pid FROM (
    SELECT key::uuid AS pid FROM jsonb_each_text(OLD.stock_reserved)
    UNION SELECT (x->>'product_id')::uuid AS pid FROM jsonb_array_elements(OLD.color_stock_reserved) x
  ) ids ORDER BY pid
  LOOP
   SELECT stock_quantity,color_stock INTO p FROM products WHERE id=r.pid FOR UPDATE;
   IF NOT FOUND OR p.stock_quantity IS NULL THEN CONTINUE; END IF;
   available=p.stock_quantity+coalesce((OLD.stock_reserved->>r.pid::text)::integer,0);
   variants=p.color_stock;
   FOR line IN SELECT x->>'id' AS color_id,sum((x->>'quantity')::integer)::integer AS qty
    FROM jsonb_array_elements(OLD.color_stock_reserved) x WHERE (x->>'product_id')::uuid=r.pid GROUP BY 1
   LOOP
    available=available+line.qty;
    IF variants IS NOT NULL THEN
     SELECT x.value AS data,(x.ordinality-1)::integer AS index INTO v
     FROM jsonb_array_elements(variants) WITH ORDINALITY x(value,ordinality) WHERE x.value->>'id'=line.color_id LIMIT 1;
     IF FOUND THEN variants=jsonb_set(variants,ARRAY[v.index::text,'quantity'],to_jsonb((v.data->>'quantity')::integer+line.qty)); END IF;
     -- If a color was removed, its returned stock stays unallocated in the total.
    END IF;
   END LOOP;
   UPDATE products SET color_stock=variants,stock_quantity=available,updated_at=now() WHERE id=r.pid;
  END LOOP;
 END IF;
 RETURN NEW;
END $function$;
-- RAY_STATEMENT
CREATE OR REPLACE TRIGGER ray_stock_orders BEFORE INSERT OR UPDATE OF deleted_at ON public.orders FOR EACH ROW EXECUTE FUNCTION public.ray_reserve_stock();
