import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { head } from "@/lib/marketplace";

export const Route = createFileRoute("/shop")({
  head: () => head("Your Shop", "Open your signed-in Muvasy shop and listings."),
  component: ShopRedirect,
});

function ShopRedirect() {
  const navigate = useNavigate();
  useEffect(() => {
    let cancelled = false;
    async function openShop() {
      const { data } = await supabase.auth.getUser();
      if (cancelled) return;
      if (!data.user) {
        void navigate({ to: "/auth", replace: true });
        return;
      }
      const { data: profile } = await supabase.from("profiles").select("username")
        .eq("id", data.user.id).maybeSingle();
      if (cancelled) return;
      const username = profile?.username ?? String(data.user.user_metadata["username"] ?? `player_${data.user.id.slice(0, 8)}`).toLowerCase();
      void navigate({ to: "/$username", params: { username: `@${username}` }, replace: true });
    }
    void openShop();
    return () => { cancelled = true; };
  }, [navigate]);
  return <div role="status" className="text-muted-foreground">Opening your shop…</div>;
}