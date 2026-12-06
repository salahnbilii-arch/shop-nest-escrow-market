import { createFileRoute } from "@tanstack/react-router";
import { InfoScreen } from "@/components/screens/community";
import { head } from "@/lib/marketplace";
export const Route = createFileRoute("/terms")({
  head: () => head("Terms", "Muvasy terms: safe game item trading in demo mode."),
  component: Screen,
});
function Screen() {
  return <InfoScreen kind="terms" />;
}
