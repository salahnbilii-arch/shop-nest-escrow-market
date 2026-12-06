import { createFileRoute } from "@tanstack/react-router";
import { CreatorsScreen } from "@/components/screens/utility";
import { head, marketplaceQuery } from "@/lib/marketplace";
export const Route = createFileRoute("/creators")({
  loader: ({ context }) => context.queryClient.ensureQueryData(marketplaceQuery),
  head: () => head("Creators", "Discover and follow Muvasy creators, traders and original game-item shops."),
  component: CreatorsScreen,
});
