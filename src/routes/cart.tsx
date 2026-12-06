import { createFileRoute } from "@tanstack/react-router";
import { CartScreen } from "@/components/screens/commerce";
import { marketplaceQuery, head } from "@/lib/marketplace";
export const Route = createFileRoute("/cart")({
  loader: ({ context }) => context.queryClient.ensureQueryData(marketplaceQuery),
  head: () =>
    head("Your Cart", "Buy and sell rare game items safely on Muvasy. Demo mode, no real money."),
  component: CartScreen,
});
