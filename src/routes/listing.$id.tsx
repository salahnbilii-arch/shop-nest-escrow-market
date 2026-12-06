import { createFileRoute } from "@tanstack/react-router";
import { ListingScreen } from "@/components/screens/commerce";
import { marketplaceQuery, head } from "@/lib/marketplace";
export const Route = createFileRoute("/listing/$id")({
  loader: ({ context }) => context.queryClient.ensureQueryData(marketplaceQuery),
  head: ({ loaderData, params }) =>
    head(
      loaderData?.listings.find((l) => l.id === params.id)?.name ?? "Game item",
      "Buy safely with Muvasy escrow protection.",
    ),
  component: ListingRoute,
});
function ListingRoute() {
  const { id } = Route.useParams();
  return <ListingScreen id={id} />;
}
