import { createFileRoute } from "@tanstack/react-router";
import { ListingScreen } from "@/components/screens/commerce";
import { marketplaceQuery, head } from "@/lib/marketplace";
import { savedReviewsQuery } from "@/components/marketplace-social";
export const Route = createFileRoute("/listing/$id")({
  loader: async ({ context, params }) => {
    const [market] = await Promise.all([
      context.queryClient.ensureQueryData(marketplaceQuery),
      // Load written reviews before render so every review count on the page matches.
      context.queryClient.ensureQueryData(savedReviewsQuery(params.id)).catch(() => []),
    ]);
    return market;
  },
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
