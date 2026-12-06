DROP POLICY IF EXISTS codes_read ON public.creator_codes;
REVOKE SELECT ON public.creator_codes FROM anon;
CREATE POLICY codes_read ON public.creator_codes FOR SELECT TO authenticated USING (user_id = (select auth.uid()));

DROP POLICY IF EXISTS profiles_read ON public.profiles;
CREATE POLICY profiles_read_public ON public.profiles FOR SELECT TO anon USING (NOT flagged);
CREATE POLICY profiles_read ON public.profiles FOR SELECT TO authenticated
USING (NOT flagged OR id = (select auth.uid()) OR (select public.has_role((select auth.uid()), 'admin')));

DROP POLICY IF EXISTS follows_read ON public.follows;
CREATE POLICY follows_read ON public.follows FOR SELECT TO anon, authenticated
USING (user_id = (select auth.uid()) OR (user_id IN (SELECT id FROM public.profiles WHERE NOT flagged) AND profile_id IN (SELECT id FROM public.profiles WHERE NOT flagged)));

DROP POLICY IF EXISTS likes_read ON public.likes;
CREATE POLICY likes_read ON public.likes FOR SELECT TO anon, authenticated
USING (user_id = (select auth.uid()) OR user_id IN (SELECT id FROM public.profiles WHERE NOT flagged));

DROP POLICY IF EXISTS comments_read ON public.comments;
CREATE POLICY comments_read ON public.comments FOR SELECT TO anon, authenticated
USING (user_id = (select auth.uid()) OR user_id IN (SELECT id FROM public.profiles WHERE NOT flagged));

DROP POLICY IF EXISTS shops_read ON public.shop_customizations;
CREATE POLICY shops_read ON public.shop_customizations FOR SELECT TO anon, authenticated
USING (user_id = (select auth.uid()) OR user_id IN (SELECT id FROM public.profiles WHERE NOT flagged));

CREATE INDEX IF NOT EXISTS profiles_unflagged_idx ON public.profiles (id) WHERE NOT flagged;