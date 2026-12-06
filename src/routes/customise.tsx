import { createFileRoute, redirect } from "@tanstack/react-router";
import { head } from "@/lib/marketplace";
export const Route = createFileRoute("/customise")({
  beforeLoad: () => {
    throw redirect({ to: "/customize", replace: true });
  },
  head: () => head("Customize Shop", "Customize your Muvasy shop."),
});
