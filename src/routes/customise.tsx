import { createFileRoute } from "@tanstack/react-router";
import { CustomiseScreen } from "@/components/screens/community";
import { marketplaceQuery, head } from "@/lib/marketplace";
export const Route = createFileRoute("/customise")({
  loader: ({ context }) => context.queryClient.ensureQueryData(marketplaceQuery),
  head: () =>
    head("Customise Shop", "Customise Shop on Muvasy, the protected game item marketplace."),
  component: CustomiseScreen,
});
