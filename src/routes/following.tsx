import { createFileRoute } from "@tanstack/react-router";
import { FollowingScreen } from "@/components/screens/utility";
import { head, marketplaceQuery } from "@/lib/marketplace";
export const Route = createFileRoute("/following")({
  loader: ({ context }) => context.queryClient.ensureQueryData(marketplaceQuery),
  head: () => head("Following", "The Muvasy shops and creators you follow."),
  component: FollowingScreen,
});
