import { createFileRoute } from "@tanstack/react-router";
import { LeaderboardScreen } from "@/components/screens/community";
import { marketplaceQuery, head } from "@/lib/marketplace";
export const Route = createFileRoute("/leaderboard")({
  loader: ({ context }) => context.queryClient.ensureQueryData(marketplaceQuery),
  head: () => head("Leaderboard", "Leaderboard on Muvasy, the protected game item marketplace."),
  component: LeaderboardScreen,
});
