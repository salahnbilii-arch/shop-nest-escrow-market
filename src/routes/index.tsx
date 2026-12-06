import { createFileRoute } from "@tanstack/react-router";
import { HomeScreen } from "@/components/screens/home";
import { marketplaceQuery, head } from "@/lib/marketplace";
export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(marketplaceQuery),
  head: () =>
    head(
      "Safe game item trading",
      "Buy and sell rare game items safely on Muvasy. Demo mode, no real money.",
    ),
  component: HomeScreen,
});
