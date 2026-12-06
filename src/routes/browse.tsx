import { createFileRoute } from "@tanstack/react-router";
import { BrowseScreen } from "@/components/screens/commerce";
import { marketplaceQuery, head } from "@/lib/marketplace";
export const Route = createFileRoute("/browse")({
  validateSearch: (search: Record<string, unknown>): { q?: string; game?: string } => ({
    ...(typeof search["q"] === "string" ? { q: search["q"] } : {}),
    ...(typeof search["game"] === "string" ? { game: search["game"] } : {}),
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(marketplaceQuery),
  head: () =>
    head(
      "Browse game items",
      "Buy and sell rare game items safely on Muvasy. Demo mode, no real money.",
    ),
  component: BrowseRoute,
});
function BrowseRoute() {
  const search = Route.useSearch();
  return (
    <BrowseScreen
      key={`${search.q}-${search.game}`}
      initialQuery={search.q ?? ""}
      initialGame={search.game ?? ""}
    />
  );
}
