import { createFileRoute } from "@tanstack/react-router";
import { AdminScreen } from "@/components/screens/community";
import { marketplaceQuery, head } from "@/lib/marketplace";
export const Route = createFileRoute("/admin")({
  loader: ({ context }) => context.queryClient.ensureQueryData(marketplaceQuery),
  head: () =>
    head("Admin Dashboard", "Admin Dashboard on Muvasy, the protected game item marketplace."),
  component: AdminScreen,
});
