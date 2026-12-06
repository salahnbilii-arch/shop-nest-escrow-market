import { createFileRoute } from "@tanstack/react-router";
import { DisputeScreen } from "@/components/screens/utility";
import { head, marketplaceQuery } from "@/lib/marketplace";
export const Route = createFileRoute("/dispute")({
  validateSearch: (search: Record<string, unknown>): { order?: string } => ({
    ...(typeof search["order"] === "string" ? { order: search["order"] } : {}),
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(marketplaceQuery),
  head: () => head("Report a Problem", "Open a Muvasy order dispute with a written reason and private image proof."),
  component: ScreenRoute,
});
function ScreenRoute() {
  const search = Route.useSearch();
  return <DisputeScreen {...(search.order ? { orderId: search.order } : {})} />;
}
