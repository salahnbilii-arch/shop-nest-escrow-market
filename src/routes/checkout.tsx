import { createFileRoute } from "@tanstack/react-router";
import { CheckoutScreen } from "@/components/screens/utility";
import { head, marketplaceQuery } from "@/lib/marketplace";
export const Route = createFileRoute("/checkout")({
  loader: ({ context }) => context.queryClient.ensureQueryData(marketplaceQuery),
  head: () => head("Secure Checkout", "Review your Muvasy demo order, creator code and escrow-protected PayPal checkout."),
  component: CheckoutScreen,
});
