import { createFileRoute } from "@tanstack/react-router";
import { InfoScreen } from "@/components/screens/community";
import { head } from "@/lib/marketplace";
export const Route = createFileRoute("/about")({
  head: () => head("About", "Muvasy about: safe game item trading in demo mode."),
  component: Screen,
});
function Screen() {
  return <InfoScreen kind="about" />;
}
