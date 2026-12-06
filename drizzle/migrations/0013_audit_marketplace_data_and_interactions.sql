CREATE TEMP TABLE listing_id_map ON COMMIT DROP AS
SELECT id AS old_id, gen_random_uuid() AS new_id FROM public.listings WHERE id::text LIKE '10000000-0000-4000-8000-%';
ALTER TABLE public.cart_items DROP CONSTRAINT cart_items_listing_id_fkey;
ALTER TABLE public.offers DROP CONSTRAINT offers_listing_id_fkey;
ALTER TABLE public.orders DROP CONSTRAINT orders_listing_id_fkey;
ALTER TABLE public.reviews DROP CONSTRAINT reviews_listing_id_fkey;
UPDATE public.cart_items c SET listing_id=m.new_id FROM listing_id_map m WHERE c.listing_id=m.old_id;
UPDATE public.offers o SET listing_id=m.new_id FROM listing_id_map m WHERE o.listing_id=m.old_id;
UPDATE public.orders o SET listing_id=m.new_id FROM listing_id_map m WHERE o.listing_id=m.old_id;
UPDATE public.reviews r SET listing_id=m.new_id FROM listing_id_map m WHERE r.listing_id=m.old_id;
UPDATE public.listings l SET id=m.new_id FROM listing_id_map m WHERE l.id=m.old_id;
ALTER TABLE public.cart_items ADD CONSTRAINT cart_items_listing_id_fkey FOREIGN KEY (listing_id) REFERENCES public.listings(id);
ALTER TABLE public.offers ADD CONSTRAINT offers_listing_id_fkey FOREIGN KEY (listing_id) REFERENCES public.listings(id);
ALTER TABLE public.orders ADD CONSTRAINT orders_listing_id_fkey FOREIGN KEY (listing_id) REFERENCES public.listings(id);
ALTER TABLE public.reviews ADD CONSTRAINT reviews_listing_id_fkey FOREIGN KEY (listing_id) REFERENCES public.listings(id);

UPDATE public.listings SET game_id='pet-sim' WHERE name='Huge Nightmare' AND seller_id='00000000-0000-4000-8000-000000000006';
UPDATE public.profiles SET avatar_key=username WHERE username IN ('muvasy','muvasyshop','voidtrader');
UPDATE public.profiles SET social_links='{"YouTube":"https://www.youtube.com/@clipqueen"}'::jsonb WHERE username='clipqueen';
UPDATE public.profiles p SET following_count=(SELECT count(*)::integer FROM public.follows f WHERE f.user_id=p.id);

ALTER TABLE public.reviews ALTER COLUMN order_id DROP NOT NULL;
ALTER TABLE public.reviews ADD COLUMN is_demo boolean NOT NULL DEFAULT false;
DROP POLICY reviews_add ON public.reviews;
CREATE POLICY reviews_add ON public.reviews FOR INSERT TO authenticated WITH CHECK (buyer_id=(select auth.uid()) AND order_id IS NOT NULL AND NOT is_demo AND order_id IN (SELECT id FROM public.orders WHERE buyer_id=(select auth.uid()) AND status='released'));
CREATE OR REPLACE FUNCTION public.review_order_links()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='public' AS $$
BEGIN
  IF NEW.is_demo THEN
    IF NEW.order_id IS NOT NULL OR NEW.listing_id IS NULL OR NEW.seller_id IS NULL THEN
      RAISE EXCEPTION 'Invalid demo review';
    END IF;
    RETURN NEW;
  END IF;
  SELECT listing_id,seller_id INTO NEW.listing_id,NEW.seller_id FROM public.orders WHERE id=NEW.order_id AND buyer_id=NEW.buyer_id AND status='released';
  IF NEW.listing_id IS NULL THEN RAISE EXCEPTION 'Only buyers of completed orders can review'; END IF;
  RETURN NEW;
END $$;
INSERT INTO public.reviews(buyer_id,seller_id,listing_id,stars,body,is_demo)
SELECT buyer.id,seller.id,l.id,5,review.body,true
FROM (VALUES
  ('clipqueen','dreamtrade','Titanic Golden Cat','The seller joined quickly and the pet arrived exactly as described. A very smooth trade.'),
  ('clipqueen','protrader','Huge Rainbow Dragon','Clear messages, fast delivery and no surprises. I would buy from this shop again.'),
  ('clipqueen','zenix','Huge Unicorn','Everything matched the listing and the escrow steps were easy to follow.'),
  ('dreamtrade','clipqueen','Frost Dragon','Friendly seller and a careful in-game handover. The item is perfect.'),
  ('protrader','clipqueen','Flame Fruit','Quick response and exactly the fruit shown in the listing.'),
  ('voidtrader','dreamtrade','Huge Nightmare','Great communication and a safe, straightforward delivery.')
) AS review(seller_username,buyer_username,listing_name,body)
JOIN public.profiles seller ON seller.username=review.seller_username
JOIN public.profiles buyer ON buyer.username=review.buyer_username
JOIN public.listings l ON l.name=review.listing_name AND l.seller_id=seller.id
WHERE NOT EXISTS (SELECT 1 FROM public.reviews r WHERE r.is_demo AND r.buyer_id=buyer.id AND r.listing_id=l.id);
INSERT INTO public.posts(user_id,body)
SELECT id,'Just completed another protected trade. Thanks for the smooth handover!' FROM public.profiles WHERE username='protrader' AND NOT EXISTS (SELECT 1 FROM public.posts p WHERE p.user_id=profiles.id);

CREATE TABLE public.listing_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id uuid NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
  sender_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  recipient_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  body text NOT NULL CHECK (char_length(body) BETWEEN 1 AND 1000),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT,INSERT ON public.listing_messages TO authenticated;
GRANT ALL ON public.listing_messages TO service_role;
ALTER TABLE public.listing_messages ENABLE ROW LEVEL SECURITY;
CREATE INDEX listing_messages_listing_created_idx ON public.listing_messages(listing_id,created_at);
CREATE INDEX listing_messages_sender_idx ON public.listing_messages(sender_id);
CREATE INDEX listing_messages_recipient_idx ON public.listing_messages(recipient_id);
CREATE POLICY listing_messages_read ON public.listing_messages FOR SELECT TO authenticated USING (sender_id=(select auth.uid()) OR recipient_id=(select auth.uid()) OR (select public.has_role((select auth.uid()),'admin')));
CREATE POLICY listing_messages_add ON public.listing_messages FOR INSERT TO authenticated WITH CHECK (sender_id=(select auth.uid()) AND sender_id<>recipient_id AND (sender_id=(SELECT seller_id FROM public.listings WHERE id=listing_id) OR recipient_id=(SELECT seller_id FROM public.listings WHERE id=listing_id)));

CREATE TABLE public.community_reward_entries (
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('gift_rain','weekly_draw')),
  period date NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY(user_id,kind,period)
);
GRANT SELECT,INSERT ON public.community_reward_entries TO authenticated;
GRANT ALL ON public.community_reward_entries TO service_role;
ALTER TABLE public.community_reward_entries ENABLE ROW LEVEL SECURITY;
CREATE INDEX community_reward_entries_period_idx ON public.community_reward_entries(kind,period);
CREATE POLICY community_reward_entries_read ON public.community_reward_entries FOR SELECT TO authenticated USING (user_id=(select auth.uid()) OR (select public.has_role((select auth.uid()),'admin')));
CREATE POLICY community_reward_entries_add ON public.community_reward_entries FOR INSERT TO authenticated WITH CHECK (user_id=(select auth.uid()) AND period=(date_trunc(CASE WHEN kind='weekly_draw' THEN 'week' ELSE 'day' END,now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC')::date);

CREATE OR REPLACE FUNCTION public.award_community_rewards(kind text)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path='public' AS $$
DECLARE period timestamptz; recipient record; tx uuid; maximum integer; cents integer; awarded integer:=0;
BEGIN
  IF kind NOT IN('gift_rain','weekly_draw') THEN RAISE EXCEPTION 'Unknown reward'; END IF;
  period:=date_trunc(CASE WHEN kind='weekly_draw' THEN 'week' ELSE 'day' END,now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC';
  PERFORM pg_advisory_xact_lock(hashtext('community:'||kind||period::text));
  IF EXISTS(SELECT 1 FROM public.community_rewards r WHERE r.kind=award_community_rewards.kind AND r.period=award_community_rewards.period) THEN RETURN 0; END IF;
  maximum:=CASE WHEN kind='gift_rain' THEN 19 ELSE 1 END;
  cents:=CASE WHEN kind='gift_rain' THEN 100 ELSE 10000 END;
  FOR recipient IN SELECT id FROM (SELECT DISTINCT p.id FROM public.profiles p JOIN public.community_reward_entries entry ON entry.user_id=p.id JOIN public.user_roles roles ON roles.user_id=p.id WHERE NOT p.flagged AND entry.kind=award_community_rewards.kind AND entry.period=award_community_rewards.period::date) entrants ORDER BY random() LIMIT maximum LOOP
    tx:=gen_random_uuid();
    INSERT INTO public.ledger_entries(transaction_id,account_id,amount_cents,description) VALUES(tx,recipient.id::text||':spend',cents,CASE WHEN kind='gift_rain' THEN 'Demo Gift Rain prize' ELSE 'Demo weekly draw prize' END),(tx,'external-demo',-cents,'Demo community prize');
    INSERT INTO public.community_rewards(user_id,kind,period,amount_cents) VALUES(recipient.id,kind,period,cents);
    INSERT INTO public.notifications(user_id,body) VALUES(recipient.id,'You won '||CASE WHEN kind='gift_rain' THEN '$1 in the demo Gift Rain!' ELSE '$100 in the demo weekly draw!' END);
    awarded:=awarded+1;
  END LOOP;
  RETURN awarded;
END $$;