import { createFileRoute } from "@tanstack/react-router";
import { ChatScreen } from "@/components/screens/community";
import { marketplaceQuery, head } from "@/lib/marketplace";
export const Route = createFileRoute("/chat/$id")({
  loader: ({ context }) => context.queryClient.ensureQueryData(marketplaceQuery),
  head: () => head("Trade Chat", "Trade Chat on Muvasy, the protected game item marketplace."),
  component: ScreenRoute,
});
function ScreenRoute() {
  const params = Route.useParams();
  return <ChatScreen id={params.id} />;
}
