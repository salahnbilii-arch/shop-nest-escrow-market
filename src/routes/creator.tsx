import { createFileRoute } from "@tanstack/react-router";
import { CreatorScreen } from "@/components/screens/community";
import { marketplaceQuery, head } from "@/lib/marketplace";
export const Route = createFileRoute("/creator")({
  loader: ({ context }) => context.queryClient.ensureQueryData(marketplaceQuery),
  head: () =>
    head("Creator Dashboard", "Creator Dashboard on Muvasy, the protected game item marketplace."),
  component: CreatorScreen,
});
