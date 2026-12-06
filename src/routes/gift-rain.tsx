import { createFileRoute } from "@tanstack/react-router";
import { GiftRainScreen } from "@/components/screens/utility";
import { head } from "@/lib/marketplace";
export const Route = createFileRoute("/gift-rain")({
  head: () => head("Gift Rain and Weekly Draw", "Enter Muvasy's daily Gift Rain and weekly $100 demo-balance draw."),
  component: GiftRainScreen,
});
