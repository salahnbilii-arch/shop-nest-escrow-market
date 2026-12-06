import { createFileRoute } from "@tanstack/react-router";
import { InfoScreen } from "@/components/screens/community";
import { head } from "@/lib/marketplace";
export const Route = createFileRoute("/help")({
  head: () => head("Help", "Muvasy help: safe game item trading in demo mode."),
  component: Screen,
});
function Screen() {
  return <InfoScreen kind="help" />;
}
