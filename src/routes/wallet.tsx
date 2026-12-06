import { createFileRoute } from "@tanstack/react-router";
import { WalletScreen } from "@/components/screens/commerce";
import { marketplaceQuery, head } from "@/lib/marketplace";
export const Route = createFileRoute("/wallet")({
  loader: ({ context }) => context.queryClient.ensureQueryData(marketplaceQuery),
  head: () =>
    head("Your Wallet", "Buy and sell rare game items safely on Muvasy. Demo mode, no real money."),
  component: WalletScreen,
});
