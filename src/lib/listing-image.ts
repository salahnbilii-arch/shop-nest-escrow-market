import { asset } from "./assets";
export function listingImage(item: { id: string; art_key: string } | undefined) {
  if (!item) return asset("golden-cat");
  return item.art_key.startsWith("storage:")
    ? `/api/public/listing-image/${item.id}`
    : asset(item.art_key);
}
