import { createFileRoute } from "@tanstack/react-router";
import { AuthScreen } from "@/components/screens/community";
import { marketplaceQuery, head } from "@/lib/marketplace";
export const Route = createFileRoute("/auth")({
  loader: ({ context }) => context.queryClient.ensureQueryData(marketplaceQuery),
  head: () => head("Sign in", "Sign in on Muvasy, the protected game item marketplace."),
  component: AuthScreen,
});
