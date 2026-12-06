import { createFileRoute } from "@tanstack/react-router";
import { FeedScreen } from "@/components/screens/community";
import { marketplaceQuery, head } from "@/lib/marketplace";
export const Route = createFileRoute("/feed")({
  loader: ({ context }) => context.queryClient.ensureQueryData(marketplaceQuery),
  head: () =>
    head("Community Feed", "Community Feed on Muvasy, the protected game item marketplace."),
  component: FeedScreen,
});
