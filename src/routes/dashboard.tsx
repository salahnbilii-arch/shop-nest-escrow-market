import { createFileRoute } from "@tanstack/react-router";
import { CreatorScreen } from "@/components/screens/community";
import { head, marketplaceQuery } from "@/lib/marketplace";
export const Route = createFileRoute("/dashboard")({
  loader: ({ context }) => context.queryClient.ensureQueryData(marketplaceQuery),
  head: () => head("Creator Dashboard", "Track Muvasy creator codes, demo views, sales commission and withdrawal eligibility."),
  component: CreatorScreen,
});
