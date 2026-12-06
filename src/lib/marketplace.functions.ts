import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
export const getMarketplace = createServerFn({ method: "GET" }).handler(async () => {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Marketplace connection unavailable");
  const db = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`)
          h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
  const [games, listings, profiles, posts, reviews] = await Promise.all([
    db.from("games").select("*").order("views_count", { ascending: false }).limit(30),
    db.from("listings").select("*").eq("archived", false).order("popularity", { ascending: false }).limit(100),
    db
      .from("profiles")
      .select("*")
      .eq("flagged", false)
      .eq("is_test", false)
      .order("sales_count", { ascending: false })
      .limit(40),
    db.from("posts").select("*").order("created_at", { ascending: false }).limit(40),
    db.from("reviews").select("listing_id,seller_id").limit(1000),
  ]);
  for (const response of [games, listings, profiles, posts, reviews])
    if (response.error) throw new Error(response.error.message);
  return {
    games: games.data ?? [],
    listings: listings.data ?? [],
    profiles: profiles.data ?? [],
    posts: posts.data ?? [],
    reviews: reviews.data ?? [],
  };
});
export const adminOverview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const role = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!role.data) throw new Error("Administrator access required");
    const [orders, disputes, users] = await Promise.all([
      context.supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100),
      context.supabase
        .from("disputes")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100),
      context.supabase.from("profiles").select("*").limit(100),
    ]);
    return { orders: orders.data ?? [], disputes: disputes.data ?? [], users: users.data ?? [] };
  });
export const checkoutCart = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { key: string }) => {
    if (!/^[0-9a-f-]{36}$/i.test(input.key)) throw new Error("Invalid checkout request");
    return input;
  })
  .handler(async ({ data, context }) => {
    const result = await context.supabase.rpc("demo_checkout", { key: data.key });
    if (result.error) throw new Error(result.error.message);
    const value = result.data as { orders?: string[] };
    const { startRun } = await import("@lovable.dev/workflows-sdk");
    const { escrowDeadlines } = await import("./workflows/escrow-deadlines");
    await Promise.all(
      (value.orders ?? []).map((orderId) =>
        startRun(escrowDeadlines, { orderId }, { idempotencyKey: `escrow:${orderId}` }),
      ),
    );
    return value;
  });
