import { createFileRoute, redirect } from "@tanstack/react-router";
import { head } from "@/lib/marketplace";

export const Route = createFileRoute("/creator-dashboard")({
  beforeLoad: () => {
    throw redirect({ to: "/dashboard", replace: true });
  },
  head: () => head("Your Creator Dashboard", "Open your Muvasy creator earnings and sales dashboard."),
});