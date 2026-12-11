-- Apply to the K Assistant Support Desk / Marketplace database BEFORE deploying.
BEGIN;
ALTER TABLE public.kamog_marketplace_media ADD COLUMN IF NOT EXISTS storage_object text;
ALTER TABLE public.kamog_marketplace_media ADD COLUMN IF NOT EXISTS colour_label text;
INSERT INTO storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
VALUES ('kamog-marketplace-private','kamog-marketplace-private',false,2500000,ARRAY['image/webp','image/jpeg']) ON CONFLICT (id) DO NOTHING;
-- Server-only functions, called only after authenticated staff permission checks.
CREATE OR REPLACE FUNCTION public.kamog_mp_approve_media_atomic(p_actor uuid,p_origin text,p_items jsonb)
RETURNS integer LANGUAGE plpgsql SECURITY INVOKER SET search_path=public AS $$
DECLARE item jsonb; n integer:=0; affected integer;
BEGIN
 IF NOT EXISTS (SELECT 1 FROM public.kamog_marketplace_staff WHERE staff_id=p_actor AND is_active AND can_manage_media) OR p_origin NOT IN ('photography','illustration','generated','supplier') OR jsonb_typeof(p_items)<>'array' OR jsonb_array_length(p_items) NOT BETWEEN 1 AND 20 THEN RAISE EXCEPTION 'Invalid media approval'; END IF;
 FOR item IN SELECT value FROM jsonb_array_elements(p_items) LOOP
  UPDATE public.kamog_marketplace_media SET alt_text=item->>'alt_text',width=(item->>'width')::integer,height=(item->>'height')::integer,file_checksum=item->>'file_checksum',file_size_bytes=(item->>'file_size_bytes')::bigint,mime_type=item->>'mime_type',image_origin=p_origin,rights_confirmed=true,approval_status='approved',is_active=true,approved_by=p_actor,approved_at=now(),include_in_schema=true,include_in_image_sitemap=true,merchant_image_eligible=false
  WHERE id=(item->>'id')::uuid AND updated_at=(item->>'updated_at')::timestamptz AND approval_status='pending' AND planned_width=(item->>'width')::integer AND planned_height=(item->>'height')::integer;
  GET DIAGNOSTICS affected=ROW_COUNT; IF affected<>1 THEN RAISE EXCEPTION 'Media changed; no images approved'; END IF; n:=n+1;
 END LOOP; RETURN n;
END $$;
REVOKE ALL ON FUNCTION public.kamog_mp_approve_media_atomic(uuid,text,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.kamog_mp_approve_media_atomic(uuid,text,jsonb) TO service_role;
CREATE OR REPLACE FUNCTION public.kamog_mp_reorder_media(p_actor uuid,p_sku text,p_items jsonb)
RETURNS integer LANGUAGE plpgsql SECURITY INVOKER SET search_path=public AS $$
DECLARE item jsonb; n integer:=0; affected integer;
BEGIN
 IF NOT EXISTS (SELECT 1 FROM public.kamog_marketplace_staff WHERE staff_id=p_actor AND is_active AND can_manage_media) OR jsonb_typeof(p_items)<>'array' OR jsonb_array_length(p_items) NOT BETWEEN 1 AND 20 THEN RAISE EXCEPTION 'Invalid media order'; END IF;
 FOR item IN SELECT value FROM jsonb_array_elements(p_items) LOOP
  UPDATE public.kamog_marketplace_media SET display_order=n WHERE id=(item->>'id')::uuid AND product_sku=p_sku AND image_role IN ('gallery','detail','branding','colour') AND updated_at=(item->>'updated_at')::timestamptz;
  GET DIAGNOSTICS affected=ROW_COUNT; IF affected<>1 THEN RAISE EXCEPTION 'Media order changed; no changes saved'; END IF; n:=n+1;
 END LOOP; RETURN n;
END $$;
REVOKE ALL ON FUNCTION public.kamog_mp_reorder_media(uuid,text,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.kamog_mp_reorder_media(uuid,text,jsonb) TO service_role;
-- Prevent a renamed product from changing its permanent identity or URL.
CREATE OR REPLACE FUNCTION public.kamog_mp_keep_product_identity() RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path=public AS $$ BEGIN IF NEW.sku IS DISTINCT FROM OLD.sku OR NEW.canonical_path IS DISTINCT FROM OLD.canonical_path THEN RAISE EXCEPTION 'Permanent product SKU and canonical URL cannot be edited'; END IF; RETURN NEW; END $$;
DROP TRIGGER IF EXISTS kamog_mp_keep_product_identity ON public.kamog_marketplace_products;
CREATE TRIGGER kamog_mp_keep_product_identity BEFORE UPDATE ON public.kamog_marketplace_products FOR EACH ROW EXECUTE FUNCTION public.kamog_mp_keep_product_identity();
COMMIT;
