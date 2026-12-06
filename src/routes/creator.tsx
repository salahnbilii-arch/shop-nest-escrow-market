import { createFileRoute, redirect } from "@tanstack/react-router";
import { head } from "@/lib/marketplace";
export const Route = createFileRoute("/creator")({
  beforeLoad: () => {
    throw redirect({ to: "/dashboard", replace: true });
  },
  head: () => head("Creator Dashboard", "Open your Muvasy creator dashboard."),
});
