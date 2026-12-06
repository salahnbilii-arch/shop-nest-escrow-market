DROP POLICY IF EXISTS listing_images_read ON storage.objects;
CREATE POLICY listing_images_read ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'listing-images' AND (storage.foldername(name))[1] = (select auth.uid())::text);
DROP POLICY IF EXISTS proof_images_read ON storage.objects;
CREATE POLICY proof_images_read ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'order-proofs' AND (
  (storage.foldername(name))[1] = (select auth.uid())::text
  OR EXISTS (SELECT 1 FROM public.messages m JOIN public.orders o ON o.id = m.order_id
    WHERE m.attachment_path = objects.name
      AND (o.buyer_id = (select auth.uid()) OR o.seller_id = (select auth.uid()) OR public.has_role((select auth.uid()), 'admin')))));