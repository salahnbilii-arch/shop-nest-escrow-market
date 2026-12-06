import { ProfileFollowing } from "@/components/marketplace-social";
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { Check, Gift, Info, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Countdown,
  Creator,
  Empty,
  Icon,
  PageTitle,
  Panel,
  Section,
} from "@/components/marketplace-ui";
import { useMarket } from "@/components/marketplace-provider";
import { marketplaceQuery, money, relativeTime, rewardPeriod } from "@/lib/marketplace";
import { supabase } from "@/integrations/supabase/client";
import { checkoutCart } from "@/lib/marketplace.functions";
import { toast } from "sonner";
import { listingImage } from "@/lib/listing-image";

export function CheckoutScreen() {
  const { data } = useSuspenseQuery(marketplaceQuery);
  const { cart, requireUser, refresh } = useMarket();
  const [code, setCode] = useState("");
  const [applied, setApplied] = useState(false);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const items = cart
    .map((c) => ({ cart: c, item: data.listings.find((l) => l.id === c.listing_id) }))
    .filter((c) => c.item !== undefined);
  const total = items.reduce((n, c) => n + (c.item?.price_cents ?? 0) * c.cart.quantity, 0);
  return (
    <>
      <PageTitle title="Secure" highlight="Checkout" subtitle="Review your demo payment and escrow protection" icon="admin-03-shield-check" />
      {!items.length ? (
        <Empty title="Your checkout is empty" text="Add an item to your cart before checking out." />
      ) : (
        <>
          <Section title="Order summary">
            {items.map(({ cart: c, item }) => item && (
              <Panel key={item.id}>
                <div className="cart-row">
                  <img className="item-image" src={listingImage(item)} alt={item.name} />
                  <div><h3>{item.name}</h3><p className="text-muted-foreground text-xs">Quantity {c.quantity}</p></div>
                  <b className="money text-primary">{money(item.price_cents * c.quantity)}</b>
                </div>
              </Panel>
            ))}
          </Section>
          <div className="chat-input mb-5">
            <input aria-label="Creator code" placeholder="Enter creator code" value={code} onChange={(e) => { setCode(e.target.value.toUpperCase()); setApplied(false); }} />
            <Button variant="outline" onClick={async () => {
              if (!requireUser()) return;
              const { error } = await supabase.rpc("apply_creator_code", { creator_code: code });
              if (!error) { setApplied(true); toast.success("Creator code permanently applied"); }
              else toast.error(error.message);
            }}>{applied ? <Check /> : "Apply"}</Button>
          </div>
          <Panel>
            <div className="summary-row"><span>Subtotal</span><b className="money">{money(total)}</b></div>
            <div className="summary-row text-muted-foreground"><span className="flex items-center gap-2">Fees <Info size={14} /></span><span>$0.00</span></div>
            <div className="summary-row summary-total"><span>Total</span><span className="text-primary money">{money(total)}</span></div>
          </Panel>
          <h2 className="section-title">Payment Method</h2>
          <div className="payment-grid">
            <div className="payment-card selected"><Icon name="marketplace-12-paypal-style" /><b>PayPal</b><small>Demo checkout</small></div>
            {["Robux via Gamepass", "Amazon Gift Card"].map((n) => <div className="payment-card opacity-50" aria-disabled="true" key={n}><Icon name="marketplace-11-credit-card" /><b>{n}</b><small>Not available in demo</small></div>)}
          </div>
          <Button className="full-button" disabled={busy} onClick={async () => {
            if (!requireUser()) return;
            setBusy(true);
            let ok = false;
            try {
              await checkoutCart({ data: { key: crypto.randomUUID() } });
              toast.success("Demo payment complete — held in escrow");
              refresh();
              ok = true;
            } catch (e) { toast.error(e instanceof Error ? e.message : "Checkout failed"); }
            setBusy(false);
            if (ok) void navigate({ to: "/orders" });
          }}>
            <Icon name="marketplace-12-paypal-style" />{busy ? "Processing demo payment..." : `Pay with PayPal — ${money(total)}`}
          </Button>
          <p className="flex justify-center items-center gap-2 text-xs text-muted-foreground mt-4"><Icon name="admin-03-shield-check" />Money held in escrow until you confirm delivery</p>
          <p className="text-center text-xs text-muted-foreground mt-3">Demo mode, no real money</p>
        </>
      )}
    </>
  );
}

export function NotificationsScreen() {
  const { user, run } = useMarket();
  const notices = useQuery({
    queryKey: ["notifications-page", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase.from("notifications").select("*").order("created_at", { ascending: false }).limit(50);
      if (error) throw error;
      return data ?? [];
    },
  });
  if (!user) return <Empty title="Sign in for notifications" text="Trade updates, follows and prize results will appear here." icon="admin-13-bell" action={false} />;
  const unread = notices.data?.filter((n) => !n.is_read).length ?? 0;
  return (
    <>
      <PageTitle title="Your" highlight="Notifications" subtitle={`${unread} unread ${unread === 1 ? "update" : "updates"}`} icon="admin-13-bell" />
      {unread > 0 && <Button variant="outline" className="mb-5" onClick={async () => {
        if (await run(() => supabase.from("notifications").update({ is_read: true }).eq("user_id", user.id).eq("is_read", false), "All notifications marked as read")) void notices.refetch();
      }}>Mark all as read</Button>}
      {notices.data?.length ? notices.data.map((n) => (
        <Panel key={n.id} className={n.is_read ? "" : "notification-unread"}>
          <div className="flex gap-3 items-start"><Icon name="admin-13-bell" /><div><p>{n.body}</p><span className="text-muted-foreground text-xs">{relativeTime(n.created_at)}</span></div>{!n.is_read && <span className="status-pill ml-auto">New</span>}</div>
        </Panel>
      )) : <Empty title="You're all caught up" text="No notifications yet." icon="admin-13-bell" action={false} />}
    </>
  );
}

export function ListingChatScreen({ listingId }: { listingId?: string }) {
  const { data } = useSuspenseQuery(marketplaceQuery);
  const { user, requireUser, run } = useMarket();
  const [body, setBody] = useState("");
  const item = data.listings.find((l) => l.id === listingId);
  const seller = data.profiles.find((p) => p.id === item?.seller_id);
  const messages = useQuery({
    queryKey: ["listing-messages", listingId, user?.id],
    enabled: !!user && !!item && user.id !== item.seller_id,
    queryFn: async () => {
      const { data, error } = await supabase.from("listing_messages").select("*").eq("listing_id", listingId ?? "").order("created_at").limit(100);
      if (error) throw error;
      return data ?? [];
    },
  });
  if (!item || !seller) return <Empty title="Choose a listing" text="Open Message seller on any listing to start a private conversation." icon="social-02-comment-bubble" />;
  return (
    <>
      <PageTitle title="Message" highlight="Seller" subtitle="Ask about the item before you buy" icon="social-02-comment-bubble" />
      <Panel><div className="seller-panel"><img className="item-image chat-listing-image" src={listingImage(item)} alt={item.name} /><div><h3>{item.name}</h3><p>@{seller.username} · {money(item.price_cents)}</p></div></div></Panel>
      {user?.id === item.seller_id ? <Panel>This is your listing. Buyer messages will appear in your order chats after checkout.</Panel> : (
        <>
          <div className="min-h-72 py-4">
            {messages.data?.length ? messages.data.map((m) => <div className={`chat-bubble ${m.sender_id === user?.id ? "mine" : ""}`} key={m.id}>{m.body}<div className="text-xs opacity-60 mt-2">{relativeTime(m.created_at)}</div></div>) : <p className="text-center text-muted-foreground text-xs my-10">No messages yet. Ask the seller about this item.</p>}
          </div>
          <form className="chat-input" onSubmit={async (e) => {
            e.preventDefault();
            const u = requireUser();
            if (!u || !body.trim()) return;
            if (await run(() => supabase.from("listing_messages").insert({ listing_id: item.id, sender_id: u.id, recipient_id: seller.id, body: body.trim() }), "Message sent")) { setBody(""); void messages.refetch(); }
          }}>
            <input aria-label="Message seller" placeholder="Write a message..." value={body} onChange={(e) => setBody(e.target.value)} maxLength={1000} required />
            <Button type="submit" size="icon" aria-label="Send message"><Send /></Button>
          </form>
        </>
      )}
    </>
  );
}

export function DisputeScreen({ orderId }: { orderId?: string }) {
  const { data } = useSuspenseQuery(marketplaceQuery);
  const { orders, user, requireUser, run } = useMarket();
  const [selected, setSelected] = useState(orderId ?? "");
  const [reason, setReason] = useState("");
  const [proof, setProof] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const eligible = orders.filter((o) => o.buyer_id === user?.id && ["paid_escrow", "sent"].includes(o.status));
  const order = eligible.find((o) => o.id === (orderId || selected));
  const item = data.listings.find((l) => l.id === order?.listing_id);
  if (!user) return <Empty title="Sign in to report a problem" text="Open an eligible order to report a delivery problem. A written reason is required, and an admin decides within 24 hours." icon="admin-15-report-flag" action={false} />;
  return (
    <>
      <PageTitle title="Report a" highlight="Problem" subtitle="A written reason is required. An admin decides every dispute within 24 hours, and your demo payment stays in escrow meanwhile." icon="admin-28-dispute-chat" />
      {!eligible.length ? <Empty title="No eligible orders" text="Only your active purchases can be disputed." icon="admin-08-lock" action={false} /> : (
        <form onSubmit={async (e: FormEvent) => {
          e.preventDefault();
          if (!order || !requireUser() || reason.trim().length < 10) return;
          setBusy(true);
          let path: string | null = null;
          if (proof) {
            path = `${user.id}/${crypto.randomUUID()}`;
            const uploaded = await supabase.storage.from("order-proofs").upload(path, proof);
            if (uploaded.error) { toast.error(uploaded.error.message); setBusy(false); return; }
            await supabase.from("messages").insert({ order_id: order.id, sender_id: user.id, body: "Dispute evidence", attachment_path: path });
          }
          const ok = await run(() => supabase.rpc("order_action", { order_id: order.id, action: "dispute", reason }), "Dispute opened — money remains protected");
          if (ok) {
            if (path) await supabase.rpc("attach_dispute_proof", { target_order: order.id, proof_path: path });
            setReason(""); setProof(null);
          }
          setBusy(false);
        }}>
          <label htmlFor="dispute-order">Order</label>
          <select id="dispute-order" required value={order?.id ?? selected} onChange={(e) => setSelected(e.target.value)}>
            <option value="">Choose an order</option>
            {eligible.map((o) => <option key={o.id} value={o.id}>{data.listings.find((l) => l.id === o.listing_id)?.name ?? "Order"} · {money(o.amount_cents)}</option>)}
          </select>
          {item && <p className="text-muted-foreground text-xs my-3">{item.name} · {money(order?.amount_cents ?? 0)}</p>}
          <label htmlFor="dispute-reason" className="mt-4">What happened?</label>
          <textarea id="dispute-reason" required minLength={10} rows={4} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Describe the issue (at least 10 characters)" />
          <label htmlFor="dispute-proof" className="mt-4">Send-proof screenshot (optional)</label>
          <input id="dispute-proof" type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => {
            const file = e.target.files?.[0] ?? null;
            if (file && (file.size > 10 * 1024 * 1024 || !["image/png", "image/jpeg", "image/webp"].includes(file.type))) { toast.error("Choose a PNG, JPG or WEBP under 10MB"); return; }
            setProof(file);
          }} />
          <Button type="submit" className="full-button mt-5" disabled={busy || !order || reason.trim().length < 10}><Icon name="admin-15-report-flag" />{busy ? "Opening dispute..." : "Open dispute"}</Button>
        </form>
      )}
    </>
  );
}

function nextSundayDraw() {
  const next = new Date();
  next.setUTCHours(23, 0, 0, 0);
  next.setUTCDate(next.getUTCDate() + ((7 - next.getUTCDay()) % 7));
  if (next.getTime() <= Date.now()) next.setUTCDate(next.getUTCDate() + 7);
  return next;
}

export function GiftRainScreen() {
  const { user, requireUser, run } = useMarket();
  const [busy, setBusy] = useState(false);
  const tomorrow = new Date();
  tomorrow.setUTCHours(23, 0, 0, 0);
  if (tomorrow.getTime() <= Date.now()) tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
  const entries = useQuery({
    queryKey: ["reward-entries", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase.from("community_reward_entries").select("kind,period").order("created_at", { ascending: false }).limit(20);
      if (error) throw error;
      return data ?? [];
    },
  });
  const winners = useQuery({
    queryKey: ["reward-winners"],
    queryFn: async () => {
      const { data, error } = await supabase.from("community_rewards").select("id,kind,period,amount_cents").order("created_at", { ascending: false }).limit(10);
      if (error) throw error;
      return data ?? [];
    },
  });
  async function enter(kind: "gift_rain" | "weekly_draw") {
    const u = requireUser();
    if (!u) return;
    setBusy(true);
    const ok = await run(() => supabase.from("community_reward_entries").insert({ user_id: u.id, kind, period: rewardPeriod(kind) }), kind === "gift_rain" ? "Gift Rain entry saved" : "Weekly draw entry saved");
    if (ok) void entries.refetch();
    setBusy(false);
  }
  const dailyEntered = entries.data?.some((e) => e.kind === "gift_rain" && e.period === rewardPeriod("gift_rain"));
  const weeklyEntered = entries.data?.some((e) => e.kind === "weekly_draw" && e.period === rewardPeriod("weekly_draw"));
  return (
    <>
      <PageTitle title="Community" highlight="Rewards" subtitle="Real saved entries. Demo balance prizes. No real money." icon="marketplace-05-gift-rain" />
      <Panel featured className="reward-card">
        <Gift size={42} className="text-primary" />
        <h2>Daily Gift Rain</h2>
        <p>Up to 19 entrants receive $1 in demo balance. Entries close at the next daily draw.</p>
        <strong className="text-2xl"><Countdown until={tomorrow.toISOString()} /></strong>
        <Button className="full-button mt-4" disabled={busy || dailyEntered} onClick={() => enter("gift_rain")}>{dailyEntered ? "Entered today" : "Enter today's Gift Rain"}</Button>
      </Panel>
      <Panel className="reward-card">
        <Icon name="marketplace-28-trophy" />
        <h2>Weekly $100 Draw</h2>
        <p>Weekly $100 Draw: one entrant receives $100 in demo balance every Sunday within 23:00–23:59 UTC.</p>
        <strong className="text-2xl"><Countdown until={nextSundayDraw().toISOString()} /></strong>
        <Button variant="outline" className="full-button mt-4" disabled={busy || weeklyEntered} onClick={() => enter("weekly_draw")}>{weeklyEntered ? "Entered this week" : "Enter the weekly draw"}</Button>
      </Panel>
      <Section title="Recent demo prizes">
        {winners.data?.length ? winners.data.map((w) => <div className="summary-row border-b" key={w.id}><span>{w.kind === "gift_rain" ? "Gift Rain" : "Weekly draw"} · {w.period}</span><b className="money text-primary">{money(w.amount_cents)}</b></div>) : <p className="text-muted-foreground">No prizes have been drawn yet.</p>}
      </Section>
      <p className="text-xs text-muted-foreground">Scheduled draws run only after the app is published. Each account gets one entry per period.</p>
    </>
  );
}

export function ValuesScreen() {
  const { data } = useSuspenseQuery(marketplaceQuery);
  const [game, setGame] = useState("all");
  const items = data.listings.filter((l) => game === "all" || l.game_id === game);
  return (
    <>
      <PageTitle title="Item" highlight="Values" subtitle="Compare current prices for demo listings in every game with available items" icon="marketplace-07-diamond-gem" />
      <label htmlFor="values-game">Game</label>
      <select id="values-game" value={game} onChange={(e) => setGame(e.target.value)} className="mb-5"><option value="all">All games</option>{data.games.filter((g) => data.listings.some((l) => l.game_id === g.id)).map((g) => <option value={g.id} key={g.id}>{g.name}</option>)}</select>
      <Panel>
        {items.length ? items.map((l) => <Link key={l.id} to="/listing/$id" params={{ id: l.id }} className="rank-row"><img src={listingImage(l)} className="rounded-lg w-11 h-11 object-cover" alt={l.name} /><span>{l.name}{l.quantity <= 0 ? " · Sold out" : ""}</span><b className="money text-primary">{money(l.price_cents)}</b></Link>) : <p className="text-muted-foreground">No values listed for this game yet.</p>}
      </Panel>
    </>
  );
}

export function CreatorsScreen() {
  const { data } = useSuspenseQuery(marketplaceQuery);
  const creators = [...data.profiles].filter((p) => !p.flagged).sort((a, b) => b.followers_count - a.followers_count);
  return (
    <>
      <PageTitle title="Meet the" highlight="Creators" subtitle="Follow original shops and community traders" icon="social-24-creator-star" />
      <Panel>
        <h2 className="section-title mb-3">Creator program</h2>
        <ul className="text-sm text-muted-foreground leading-7 list-disc pl-5">
          <li>$0.50 per 1,000 views from the US/Europe, $0.30 average, $0.15 from Arab/developing countries.</li>
          <li>+5% permanent commission on every sale made with your creator code, forever.</li>
          <li>Minimum withdrawal $10; maximum $100 per withdrawal.</li>
          <li>Your account must be 30 days old.</li>
          <li>Cash withdrawals open only when monthly platform sales reach $5,000.</li>
          <li>The creator fund is 50% of the month's commission; any excess queues to next month.</li>
          <li>Views are counted 30 days after posting.</li>
        </ul>
        <p className="text-xs text-muted-foreground mt-2">Demo mode, no real money is moved.</p>
      </Panel>
      <div className="creator-directory">{creators.map((p) => <Creator key={p.id} profile={p} />)}</div>
      <Button asChild className="full-button mt-5"><Link to="/dashboard">Open your Creator Dashboard</Link></Button>
    </>
  );
}

export function FollowingScreen() {
  const { data } = useSuspenseQuery(marketplaceQuery);
  const { user } = useMarket();
  if (!user)
    return <Empty title="Sign in to see who you follow" text="Shops you follow will appear here." icon="social-05-following-person" />;
  return (
    <>
      <PageTitle title="Following" subtitle="Shops you follow on Muvasy" icon="social-05-following-person" />
      <ProfileFollowing profileId={user.id} profiles={data.profiles} />
    </>
  );
}
