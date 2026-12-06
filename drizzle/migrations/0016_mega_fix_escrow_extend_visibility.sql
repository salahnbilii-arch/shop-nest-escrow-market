ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS confirm_extensions integer NOT NULL DEFAULT 0;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS archived boolean NOT NULL DEFAULT false;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_test boolean NOT NULL DEFAULT false;

CREATE OR REPLACE FUNCTION public.order_action(order_id uuid, action text, reason text DEFAULT ''::text)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$ DECLARE o public.orders; BEGIN
SELECT * INTO o FROM public.orders WHERE id=order_id FOR UPDATE;
IF o.id IS NULL THEN RAISE EXCEPTION 'Order not found'; END IF;
IF action='send' AND o.seller_id=auth.uid() AND o.status='paid_escrow' AND o.send_deadline>now() THEN
  UPDATE public.orders SET status='sent',confirm_deadline=now()+interval '48 hours' WHERE id=o.id;
ELSIF action='confirm' AND o.buyer_id=auth.uid() AND o.status='sent' THEN
  PERFORM public.settle_escrow(o.id,o.amount_cents,0,'Delivery confirmed');
ELSIF action='extend' AND o.buyer_id=auth.uid() AND o.status='sent' AND o.confirm_extensions<3
  AND o.confirm_deadline>now() AND o.confirm_deadline<=now()+interval '12 hours' THEN
  UPDATE public.orders SET confirm_deadline=confirm_deadline+interval '48 hours', confirm_extensions=confirm_extensions+1 WHERE id=o.id;
ELSIF action='dispute' AND o.buyer_id=auth.uid() AND o.status IN('paid_escrow','sent') AND char_length(reason)>=10 THEN
  INSERT INTO public.disputes(order_id,buyer_id,reason) VALUES(o.id,o.buyer_id,reason);
  UPDATE public.orders SET status='disputed' WHERE id=o.id;
ELSE RAISE EXCEPTION 'This action is not permitted for this order'; END IF;
INSERT INTO public.order_events(order_id,status) SELECT id,CASE WHEN action='extend' THEN 'extended' ELSE status END FROM public.orders WHERE id=o.id;
RETURN jsonb_build_object('ok',true); END $function$;

CREATE OR REPLACE FUNCTION public.seller_badges(target_seller uuid)
 RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$ WITH recent AS (SELECT id,created_at FROM public.orders WHERE seller_id=target_seller AND status='released' ORDER BY created_at DESC LIMIT 10),
timed AS (SELECT extract(epoch FROM (min(sent.created_at)-r.created_at)) secs FROM recent r JOIN public.order_events sent ON sent.order_id=r.id AND sent.status='sent' GROUP BY r.id,r.created_at)
SELECT jsonb_build_object(
 'instant',coalesce((SELECT count(*)>=3 AND avg(secs)<1800 FROM timed),false),
 'finished',(SELECT count(*) FROM timed),
 'trusted',(SELECT count(*)>=10 FROM public.orders WHERE seller_id=target_seller AND status='released') AND NOT EXISTS(SELECT 1 FROM public.disputes d JOIN public.orders o ON d.order_id=o.id WHERE o.seller_id=target_seller)) $function$;