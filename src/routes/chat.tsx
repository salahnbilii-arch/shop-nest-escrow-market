import { createFileRoute, Outlet } from "@tanstack/react-router";
import { head } from "@/lib/marketplace";
export const Route = createFileRoute("/chat")({
  head: () => head("Muvasy Chat", "Private listing and escrow order conversations on Muvasy."),
  component: ChatLayout,
});
function ChatLayout() {
  return <Outlet />;
}
