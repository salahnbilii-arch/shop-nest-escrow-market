import { createFileRoute } from "@tanstack/react-router";
import { ProfileScreen } from "@/components/screens/community";
import { marketplaceQuery, head } from "@/lib/marketplace";
export const Route = createFileRoute("/$username")({
  loader: ({ context }) => context.queryClient.ensureQueryData(marketplaceQuery),
  head: () =>
    head("Player profile", "Player profile on Muvasy, the protected game item marketplace."),
  component: ScreenRoute,
});
function ScreenRoute() {
  const params = Route.useParams();
  return <ProfileScreen username={params.username} />;
}
