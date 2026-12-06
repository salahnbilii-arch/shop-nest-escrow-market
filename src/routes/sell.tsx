import { createFileRoute } from "@tanstack/react-router";
import { SellScreen } from "@/components/screens/commerce";
import { marketplaceQuery, head } from "@/lib/marketplace";
export const Route = createFileRoute("/sell")({
  loader: ({ context }) => context.queryClient.ensureQueryData(marketplaceQuery),
  head: () =>
    head(
      "Sell an Item",
      "Buy and sell rare game items safely on Muvasy. Demo mode, no real money.",
    ),
  component: SellScreen,
});
