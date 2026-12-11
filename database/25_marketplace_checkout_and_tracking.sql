-- Apply only after reviewing against the live schema. No existing orders or enquiries are altered.
BEGIN;
CREATE OR REPLACE FUNCTION public.kamog_mp_create_draft_from_request(p_actor uuid,p_enquiry uuid)
RETURNS public.kamog_marketplace_orders LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE e public.kamog_enquiries%ROWTYPE; o public.kamog_marketplace_orders%ROWTYPE; p public.kamog_marketplace_products%ROWTYPE; snap jsonb; item jsonb;
BEGIN
 IF NOT EXISTS (SELECT 1 FROM public.kamog_marketplace_staff m JOIN public.staff_profiles s ON s.id=m.staff_id WHERE m.staff_id=p_actor AND m.is_active AND s.is_active AND m.can_manage_orders) THEN RAISE EXCEPTION 'Order permission required'; END IF;
 SELECT * INTO e FROM public.kamog_enquiries WHERE id=p_enquiry AND request_type IN ('marketplace_order','marketplace_quote') AND submission_state='received' AND status<>'spam' FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Marketplace enquiry unavailable'; END IF;
 SELECT * INTO o FROM public.kamog_marketplace_orders WHERE enquiry_id=e.id;
 IF FOUND THEN RETURN o; END IF;
 IF e.details ? 'marketplace_snapshot' THEN
   snap := (e.details->>'marketplace_snapshot')::jsonb;
   IF snap->>'version' IS DISTINCT FROM '1' OR jsonb_typeof(snap->'items') IS DISTINCT FROM 'array' OR jsonb_array_length(snap->'items') NOT BETWEEN 1 AND 30 THEN RAISE EXCEPTION 'Invalid validated order snapshot'; END IF;
 END IF;
 INSERT INTO public.kamog_marketplace_orders(enquiry_id,customer_name,customer_email,customer_phone,organization,customer_requirements,created_by,delivery_method,delivery_address,purchase_order_reference)
 VALUES(e.id,e.customer_name,e.customer_email,e.customer_phone,e.organization,left(coalesce(e.details->>'summary',''),18000),p_actor,CASE snap->>'delivery' WHEN 'delivery' THEN 'delivery' WHEN 'installation' THEN 'installation' ELSE 'collection' END,nullif(left(snap->>'location',500),''),nullif(left(snap->>'purchaseOrder',100),'')) RETURNING * INTO o;
 IF snap IS NOT NULL THEN
   FOR item IN SELECT value FROM jsonb_array_elements(snap->'items') LOOP
     SELECT * INTO STRICT p FROM public.kamog_marketplace_products WHERE sku=item->>'sku';
     IF (item->>'quantity')::integer NOT BETWEEN 1 AND 10000 OR (item->>'units_per_sale')::integer NOT BETWEEN 1 AND 1000000 THEN RAISE EXCEPTION 'Invalid requested quantity'; END IF;
     INSERT INTO public.kamog_marketplace_order_items(order_id,product_sku,product_name,quantity,units_per_sale,unit_label,unit_price,specifications,is_active)
     VALUES(o.id,p.sku,p.name,(item->>'quantity')::integer,(item->>'units_per_sale')::integer,left(item->>'unit_label',100),coalesce((item->>'estimated_price')::bigint,0),jsonb_build_object('requirements',left(coalesce(item->>'requirements',''),2000),'price_review_required',true,'requested_estimate',item->'estimated_price'),true);
   END LOOP;
 END IF;
 RETURN o;
END $$;
REVOKE ALL ON FUNCTION public.kamog_mp_create_draft_from_request(uuid,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.kamog_mp_create_draft_from_request(uuid,uuid) TO service_role;
CREATE OR REPLACE FUNCTION public.kamog_mp_require_reviewed_lines() RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
BEGIN
 IF OLD.status='draft' AND NEW.status='confirmed' AND EXISTS(SELECT 1 FROM public.kamog_marketplace_order_items WHERE order_id=NEW.id AND is_active AND (unit_price<=0 OR specifications->>'price_review_required'='true')) THEN RAISE EXCEPTION 'Review every order line price before confirmation'; END IF;
 RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS kamog_mp_require_reviewed_lines ON public.kamog_marketplace_orders;
CREATE TRIGGER kamog_mp_require_reviewed_lines BEFORE UPDATE OF status ON public.kamog_marketplace_orders FOR EACH ROW EXECUTE FUNCTION public.kamog_mp_require_reviewed_lines();
COMMIT;
