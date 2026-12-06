import { createFileRoute } from "@tanstack/react-router";
import { ListingChatScreen } from "@/components/screens/utility";
import { head, marketplaceQuery } from "@/lib/marketplace";
export const Route = createFileRoute("/chat/")({
  validateSearch: (search: Record<string, unknown>): { listing?: string } => ({
    ...(typeof search["listing"] === "string" ? { listing: search["listing"] } : {}),
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(marketplaceQuery),
  head: () => head("Message a Seller", "Ask a Muvasy seller about a listing in a private conversation."),
  component: ScreenRoute,
});
function ScreenRoute() {
  const search = Route.useSearch();
  return <ListingChatScreen {...(search.listing ? { listingId: search.listing } : {})} />;
}
