import { createFileRoute } from "@tanstack/react-router";
import { NotificationsScreen } from "@/components/screens/utility";
import { head } from "@/lib/marketplace";
export const Route = createFileRoute("/notifications")({
  head: () => head("Notifications", "Read your Muvasy trade, follower and community reward notifications."),
  component: NotificationsScreen,
});
