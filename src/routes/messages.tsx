import { createFileRoute, redirect } from "@tanstack/react-router";
import { head } from "@/lib/marketplace";

export const Route = createFileRoute("/messages")({
  beforeLoad: () => {
    throw redirect({ to: "/chat", replace: true });
  },
  head: () => head("Messages", "Open your private Muvasy conversations."),
});