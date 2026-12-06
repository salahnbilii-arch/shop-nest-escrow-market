import { createFileRoute } from "@tanstack/react-router";
import { CustomizeScreen } from "@/components/screens/community";
import { head, marketplaceQuery } from "@/lib/marketplace";
export const Route = createFileRoute("/customize")({
  loader: ({ context }) => context.queryClient.ensureQueryData(marketplaceQuery),
  head: () => head("Customize Shop", "Choose your own Muvasy shop theme, name, badge, frame and seasonal extras."),
  component: CustomizeScreen,
});
