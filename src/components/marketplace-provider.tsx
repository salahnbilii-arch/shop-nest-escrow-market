import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { User } from "@supabase/supabase-js";
import { toast } from "sonner";
import { useNavigate } from "@tanstack/react-router";
import type { Database } from "@/integrations/supabase/types";
type Cart = Database["public"]["Tables"]["cart_items"]["Row"];
type Entry = Database["public"]["Tables"]["ledger_entries"]["Row"];
type Order = Database["public"]["Tables"]["orders"]["Row"];
type Context = {
  user: User | null;
  cart: Cart[];
  orders: Order[];
  entries: Entry[];
  spend: number;
  cash: number;
  pending: number;
  addCart: (id: string) => Promise<boolean>;
  updateCart: (id: string, quantity: number) => Promise<void>;
  refresh: () => void;
  requireUser: () => User | null;
  run: (
    fn: () => PromiseLike<{ error: { message: string } | null }>,
    message: string,
  ) => Promise<boolean>;
};
const MarketContext = createContext<Context | null>(null);
export function MarketplaceProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const qc = useQueryClient();
  const navigate = useNavigate();
  useEffect(() => {
    void supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (["SIGNED_IN", "SIGNED_OUT", "USER_UPDATED", "INITIAL_SESSION"].includes(event)) {
        setUser(session?.user ?? null);
        if (event === "SIGNED_OUT") qc.removeQueries({ queryKey: ["private"] });
        else void qc.invalidateQueries({ queryKey: ["private"] });
      }
    });
    return () => data.subscription.unsubscribe();
  }, [qc]);
  const privateQuery = useQuery({
    queryKey: ["private", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const [cart, orders, entries, balances] = await Promise.all([
        supabase.from("cart_items").select("*").limit(100),
        supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(100),
        supabase
          .from("ledger_entries")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(150),
        supabase.rpc("wallet_balances"),
      ]);
      for (const r of [cart, orders, entries, balances])
        if (r.error) throw new Error(r.error.message);
      return {
        cart: cart.data ?? [],
        orders: orders.data ?? [],
        entries: entries.data ?? [],
        balances: balances.data as { spend: number; cash: number; pending: number },
      };
    },
  });
  const refresh = () => {
    void qc.invalidateQueries({ queryKey: ["private"] });
    void qc.invalidateQueries({ queryKey: ["marketplace"] });
  };
  const requireUser = () => {
    if (!user) {
      toast("Sign in to continue");
      void navigate({ to: "/auth" });
      return null;
    }
    return user;
  };
  const run = async (
    fn: () => PromiseLike<{ error: { message: string } | null }>,
    message: string,
  ) => {
    try {
      const { error } = await fn();
      if (error) {
        toast.error(error.message);
        return false;
      }
      toast.success(message);
      refresh();
      return true;
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Please try again");
      return false;
    }
  };
  const addCart = async (id: string) => {
    const u = requireUser();
    if (!u) return false;
    const current = privateQuery.data?.cart.find((c) => c.listing_id === id);
    return run(
      () =>
        supabase
          .from("cart_items")
          .upsert({ user_id: u.id, listing_id: id, quantity: (current?.quantity ?? 0) + 1 }),
      "Added to your cart",
    );
  };
  const updateCart = async (id: string, quantity: number) => {
    const u = requireUser();
    if (!u) return;
    await run(
      () =>
        quantity <= 0
          ? supabase.from("cart_items").delete().eq("user_id", u.id).eq("listing_id", id)
          : supabase
              .from("cart_items")
              .update({ quantity })
              .eq("user_id", u.id)
              .eq("listing_id", id),
      quantity <= 0 ? "Item removed" : "Quantity updated",
    );
  };
  const entries = privateQuery.data?.entries ?? [];
  const spend = privateQuery.data?.balances.spend ?? 0;
  const cash = privateQuery.data?.balances.cash ?? 0;
  const pending = privateQuery.data?.balances.pending ?? 0;
  return (
    <MarketContext.Provider
      value={{
        user,
        cart: privateQuery.data?.cart ?? [],
        orders: privateQuery.data?.orders ?? [],
        entries,
        spend,
        cash,
        pending,
        addCart,
        updateCart,
        refresh,
        requireUser,
        run,
      }}
    >
      {children}
    </MarketContext.Provider>
  );
}
export function useMarket() {
  const context = useContext(MarketContext);
  if (!context) throw new Error("Marketplace provider missing");
  return context;
}
