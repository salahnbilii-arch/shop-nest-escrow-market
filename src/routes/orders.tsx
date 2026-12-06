import { createFileRoute } from "@tanstack/react-router";
import { OrdersScreen } from "@/components/screens/commerce";
import { marketplaceQuery, head } from "@/lib/marketplace";
export const Route = createFileRoute("/orders")({
  loader: ({ context }) => context.queryClient.ensureQueryData(marketplaceQuery),
  head: () =>
    head("My Orders", "Buy and sell rare game items safely on Muvasy. Demo mode, no real money."),
  component: OrdersScreen,
});
