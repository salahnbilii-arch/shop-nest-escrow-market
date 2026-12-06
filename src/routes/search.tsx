import { createFileRoute, redirect } from "@tanstack/react-router";
import { head } from "@/lib/marketplace";
export const Route = createFileRoute("/search")({
  beforeLoad: () => {
    throw redirect({ to: "/browse", replace: true });
  },
  head: () => head("Search", "Search Muvasy game items, games and sellers."),
});
