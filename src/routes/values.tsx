import { createFileRoute } from "@tanstack/react-router";
import { ValuesScreen } from "@/components/screens/utility";
import { head, marketplaceQuery } from "@/lib/marketplace";
export const Route = createFileRoute("/values")({
  loader: ({ context }) => context.queryClient.ensureQueryData(marketplaceQuery),
  head: () => head("Item Values", "Compare current Muvasy demo listing values for every available game."),
  component: ValuesScreen,
});
