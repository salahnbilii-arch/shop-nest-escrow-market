import { createFileRoute, redirect } from "@tanstack/react-router";
import { head } from "@/lib/marketplace";
export const Route = createFileRoute("/profile/$username")({
  beforeLoad: ({ params }) => {
    throw redirect({
      to: "/$username",
      params: { username: `@${params.username.replace(/^@/, "").toLowerCase()}` },
      replace: true,
    });
  },
  head: () => head("Profile", "Open a Muvasy seller profile."),
});
