INSERT INTO public.reviews(buyer_id,seller_id,listing_id,stars,body,is_demo)
SELECT buyer.id,seller.id,l.id,5,review.body,true
FROM (VALUES
  ('luxtrade','clipqueen','Huge Rainbow Cat','The item matched the photos and the seller stayed with me until the trade was complete.'),
  ('zenix','dreamtrade','Dark Blade','A clear, quick handover with helpful messages throughout the escrow process.'),
  ('muvasyshop','protrader','Huge Golden Angel','Exactly as advertised and delivered with care. The whole purchase felt protected.')
) AS review(seller_username,buyer_username,listing_name,body)
JOIN public.profiles seller ON seller.username=review.seller_username
JOIN public.profiles buyer ON buyer.username=review.buyer_username
JOIN public.listings l ON l.name=review.listing_name AND l.seller_id=seller.id
WHERE NOT EXISTS (SELECT 1 FROM public.reviews r WHERE r.is_demo AND r.buyer_id=buyer.id AND r.listing_id=l.id);