import { Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { Star, Trash2, Info, Plus, Check, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  PageTitle,
  Panel,
  Icon,
  ItemCard,
  Tabs,
  Avatar,
  Verified,
  Quantity,
  Empty,
  Countdown,
  Section,
} from "@/components/marketplace-ui";
import { useMarket } from "@/components/marketplace-provider";
import { marketplaceQuery, money, sellerFee, validOffer, transferTax, normalizeSellPrice, canExtendConfirm as canExtend } from "@/lib/marketplace";
import { asset } from "@/lib/assets";
import { listingImage } from "@/lib/listing-image";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { SellerBadges, SavedReviews, ReviewForm, savedReviewsQuery } from "@/components/marketplace-social";
import { checkoutCart } from "@/lib/marketplace.functions";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from "recharts";
const chartData = Array.from({ length: 30 }, (_, i) => ({
  day: i + 1,
  price: Math.round(91 + Math.sin(i / 3) * 7 + i * 0.24),
}));
export function PriceChart() {
  return (
    <div className="chart">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData}>
          <XAxis
            dataKey="day"
            tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            width={42}
            domain={[80, 120]}
            tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
            tickFormatter={(n) => `$${n}`}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              background: "var(--card)",
              borderColor: "var(--border)",
              borderRadius: 12,
            }}
            formatter={(v) => [`$${v}`, "Price"]}
          />
          <Area
            type="monotone"
            dataKey="price"
            stroke="var(--primary)"
            fill="var(--primary)"
            fillOpacity={0.1}
            strokeWidth={2}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
export function BrowseScreen({
  initialQuery = "",
  initialGame = "",
}: {
  initialQuery?: string;
  initialGame?: string;
}) {
  const { data } = useSuspenseQuery(marketplaceQuery);
  const [query, setQuery] = useState(initialQuery);
  const [game, setGame] = useState(initialGame);
  const [sort, setSort] = useState("popular");
  const [max, setMax] = useState("");
  const items = data.listings
    .filter((l) => {
      const p = data.profiles.find((p) => p.id === l.seller_id);
      return (
        l.quantity > 0 &&
        (!game || l.game_id === game) &&
        (!max || l.price_cents <= Number(max) * 100) &&
        `${l.name} ${p?.username ?? ""} ${data.games.find((g) => g.id === l.game_id)?.name ?? ""}`
          .toLowerCase()
          .includes(query.toLowerCase())
      );
    })
    .sort((a, b) =>
      sort === "low"
        ? a.price_cents - b.price_cents
        : sort === "high"
          ? b.price_cents - a.price_cents
          : sort === "new"
            ? new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
            : b.popularity - a.popularity,
    );
  return (
    <>
      <PageTitle
        title="Find your next"
        highlight="upgrade"
        subtitle="Rare items. Real sellers. Every trade protected."
      />
      <div className="filters">
        <input
          aria-label="Search marketplace"
          placeholder="Search items, games, sellers..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select aria-label="Filter by game" value={game} onChange={(e) => setGame(e.target.value)}>
          <option value="">All games</option>
          {data.games.map((g) => (
            <option value={g.id} key={g.id}>
              {g.name}
            </option>
          ))}
        </select>
        <select aria-label="Sort listings" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="popular">Most popular</option>
          <option value="low">Price: low to high</option>
          <option value="high">Price: high to low</option>
          <option value="new">Newest first</option>
        </select>
      </div>
      <div className="flex justify-between items-center mb-5 gap-4">
        <p className="text-muted-foreground text-xs">{items.length} listings</p>
        <div className="max-price-field">
          <label htmlFor="max-price">Max price ($)</label>
          <input
            id="max-price"
            aria-label="Max price ($)"
            type="number"
            min="0"
            step="0.01"
            placeholder="99.99"
            value={max}
            onChange={(e) => setMax(e.target.value)}
          />
        </div>
      </div>
      {items.length ? (
        <div className="item-grid">
          {items.map((l) => (
            <ItemCard key={l.id} item={l} />
          ))}
        </div>
      ) : (
        <Empty
          title="No items found"
          text="Try another game or a different search."
          action={false}
        />
      )}
    </>
  );
}
export function SellScreen() {
  const { data } = useSuspenseQuery(marketplaceQuery);
  const { requireUser, run, user } = useMarket();
  const navigate = useNavigate();
  const [game, setGame] = useState("pet-sim");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("99.99");
  const [quantity, setQuantity] = useState(1);
  const [offers, setOffers] = useState(true);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [addGame, setAddGame] = useState(false);
  const [newGame, setNewGame] = useState("");
  const [platform, setPlatform] = useState("Roblox");
  const cents = Math.round(Number(price || 0) * 100);
  async function submit(e: FormEvent) {
    e.preventDefault();
    const u = requireUser();
    if (!u) return;
    if (cents < 1 || cents > 1_000_000) {
      toast.error("Enter a price from $0.01 to $10,000");
      return;
    }
    if (!file) {
      toast.error("Upload an item image first");
      return;
    }
    setBusy(true);
    try {
      const path = `${u.id}/${crypto.randomUUID()}.webp`;
      const image = await compressImage(file);
      const { error } = await supabase.storage
        .from("listing-images")
        .upload(path, image, { contentType: "image/webp" });
      if (error) throw error;
      const publicUrl = `storage:${path}`;
      const ok = await run(
        () =>
          supabase
            .from("listings")
            .insert({
              seller_id: u.id,
              game_id: game,
              name,
              description,
              price_cents: cents,
              quantity,
              accept_offers: offers,
              art_key: publicUrl,
            }),
        "Your item is listed",
      );
      if (ok) void navigate({ to: "/browse" });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Image upload failed");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <PageTitle
        title="Sell an"
        highlight="Item"
        subtitle="List your game item and reach thousands of buyers"
      />
      <form onSubmit={submit}>
        <label className="upload-box" htmlFor="item-upload">
          <Icon name="social-11-image-picture" />
          <b>{file ? file.name : "Upload item image"}</b>
          <span>PNG, JPG or WEBP · Max 10MB</span>
          <input
            hidden
            id="item-upload"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              if (
                f.size > 10 * 1024 * 1024 ||
                !["image/png", "image/jpeg", "image/webp"].includes(f.type)
              ) {
                toast.error("Choose a PNG, JPG or WEBP under 10MB");
                return;
              }
              setFile(f);
            }}
          />
        </label>
        <div className="form-field">
          <div className="flex justify-between items-center">
            <label htmlFor="sell-game">Game</label>
            <Button type="button" variant="ghost" size="sm" onClick={() => setAddGame(!addGame)}>
              <Plus />
              Add a game
            </Button>
          </div>
          <select id="sell-game" value={game} onChange={(e) => setGame(e.target.value)}>
            {data.games.map((g) => (
              <option key={g.id} value={g.id}>
                {g.platform === "Steam" ? `${g.name} (Steam)` : g.name}
              </option>
            ))}
          </select>
        </div>
        {addGame && (
          <Panel>
            <label htmlFor="new-game">Game name</label>
            <input
              id="new-game"
              value={newGame}
              onChange={(e) => setNewGame(e.target.value)}
              placeholder="Game name"
            />
            <label htmlFor="platform" className="mt-3">
              Platform
            </label>
            <select id="platform" value={platform} onChange={(e) => setPlatform(e.target.value)}>
              <option>Roblox</option>
              <option>Steam</option>
              <option>Other</option>
            </select>
            {platform === "Steam" && (
              <p className="text-gold text-xs mt-2" role="status">
                Steam 7-day payout hold: your earnings unlock 7 days after the buyer confirms.
              </p>
            )}
            <Button
              className="mt-3"
              type="button"
              onClick={async () => {
                if (!requireUser()) return;
                const id = newGame.toLowerCase().replace(/[^a-z0-9]+/g, "-");
                if (!id) return;
                const ok = await run(
                  () =>
                    supabase
                      .from("games")
                      .insert({
                        id,
                        name: newGame,
                        platform,
                        payout_hold_days: platform === "Steam" ? 7 : 0,
                      }),
                  "Game added",
                );
                if (ok) {
                  setGame(id);
                  setAddGame(false);
                }
              }}
            >
              Add game
            </Button>
          </Panel>
        )}
        <div className="form-field">
          <label htmlFor="item-name">Item name</label>
          <input
            required
            id="item-name"
            placeholder="e.g. Titanic Golden Cat"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="form-field">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            maxLength={500}
            rows={3}
            placeholder="Add a description (optional)..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <p className="text-right text-xs text-muted-foreground">{description.length} / 500</p>
        </div>
        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="price">Price in USD</label>
            <input
              required
              id="price"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              pattern={"\\d{1,5}(\\.\\d{1,2})?"}
              title="A price from 0.01 to 10000 with up to 2 decimals"
              value={price}
              onChange={(e) => {
                const typed = e.target.value.replace(/[^0-9.]/g, "");
                // A single extra keystroke past 2 decimals is ignored; pasted long values are rounded.
                const extraDigit =
                  typed.length === price.length + 1 &&
                  typed.startsWith(price) &&
                  (typed.split(".")[1]?.length ?? 0) > 2;
                const next = extraDigit ? price : normalizeSellPrice(typed);
                if (next !== e.target.value) e.target.value = next;
                setPrice(next);
              }}
              onBlur={() => {
                if (price && Number.isFinite(Number(price))) {
                  setPrice((Math.round((Number(price) + Number.EPSILON) * 100) / 100).toFixed(2));
                }
              }}
            />
          </div>
          <div className="form-field">
            <label>Quantity</label>
            <Quantity value={quantity} onChange={setQuantity} />
          </div>
        </div>
        <Panel featured>
          <div className="flex items-center gap-3 mb-3">
            <Icon name="marketplace-27-bar-chart" />
            <b>
              You receive{" "}
              <span className="text-primary text-xl money">{money(cents - sellerFee(cents))}</span>{" "}
              after 10% fee
            </b>
          </div>
          <div className="summary-row text-muted-foreground">
            <span>Item price</span>
            <span className="money">{money(cents)}</span>
          </div>
          <div className="summary-row text-muted-foreground">
            <span>Platform fee (10%)</span>
            <span className="money">−{money(sellerFee(cents))}</span>
          </div>
          <div className="summary-row border-t">
            <b>You get</b>
            <b className="text-primary money">{money(cents - sellerFee(cents))}</b>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Example: Sell for $100 → you receive $90
          </p>
          {data.games.find((g) => g.id === game)?.platform === "Steam" && (
            <p className="text-gold text-xs mt-2">
              Steam 7-day payout hold: your earnings unlock 7 days after the buyer confirms.
            </p>
          )}
        </Panel>
        <Panel>
          <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
            <Icon name="marketplace-19-handshake" />
            <div>
              <b>Accept offers 40–100%</b>
              <p className="text-xs text-muted-foreground mt-1">
                Let buyers make offers within this range
              </p>
            </div>
            <Switch aria-label="Accept offers" checked={offers} onCheckedChange={setOffers} />
          </div>
        </Panel>
        <Button type="submit" className="full-button" disabled={busy}>
          <Icon name="marketplace-03-price-tag" />
          {busy ? "Listing your item..." : "List Item"}
        </Button>
      </form>
    </>
  );
}
export function ListingScreen({ id }: { id: string }) {
  const { data } = useSuspenseQuery(marketplaceQuery);
  const item = data.listings.find((l) => l.id === id);
  const { addCart, requireUser, run } = useMarket();
  const navigate = useNavigate();
  const [tab, setTab] = useState("Description");
  const [offerOpen, setOfferOpen] = useState(false);
  const [offer, setOffer] = useState("");
  const reviews = useQuery(savedReviewsQuery(item?.id));
  if (!item) return <Empty title="Item not found" text="This listing is no longer available." />;
  const seller = data.profiles.find((p) => p.id === item.seller_id);
  const game = data.games.find((g) => g.id === item.game_id);
  const image = listingImage(item);
  const listingReviews = reviews.data?.length ?? 0;
  return (
    <>
      <img className="detail-art" src={image} alt={item.name} />
      <div className="detail-title-row">
        <div>
          <h1>{item.name}</h1>
          <span className="game-chip">
            <Icon name="marketplace-34-game-controller" />
            {game?.name}
          </span>
        </div>
        <strong className="detail-price money">{money(item.price_cents)}</strong>
      </div>
      <Panel>
        <Link
          to="/$username"
          params={{ username: `@${seller?.username ?? "seller"}` }}
          className="seller-panel"
        >
          <Avatar name={seller?.avatar_key ?? seller?.username ?? "seller"} />
          <div>
            <h3 className="flex items-center gap-2">
              @{seller?.username}
              {seller?.verified && <Verified />}
            </h3>
            <p className="flex items-center gap-1">
              <Star size={15} className="text-gold" />
              {listingReviews > 0
                ? `${Number(seller?.rating ?? 0).toFixed(1)} · ${listingReviews} ${listingReviews === 1 ? "review" : "reviews"} on this item · ${compactSales(seller?.sales_count ?? 0)} sales`
                : "No reviews for this item yet"}
            </p>
          </div>
        </Link>
        <SellerBadges sellerId={item.seller_id} />
      </Panel>
      <div className="action-row">
        <Button
          disabled={item.quantity <= 0}
          onClick={async () => {
            if (await addCart(item.id)) void navigate({ to: "/cart" });
          }}
        >
          <Icon name="marketplace-02-shopping-cart" />
          Buy Now
        </Button>
        <Button
          variant="outline"
          onClick={() => setOfferOpen(!offerOpen)}
          disabled={!item.accept_offers}
        >
          <Icon name="marketplace-19-handshake" />
          Make an Offer
        </Button>
      </div>
      <Button
        variant="outline"
        className="full-button mb-3"
        disabled={item.quantity <= 0}
        onClick={() => addCart(item.id)}
      >
        <Icon name="marketplace-01-shopping-bag" />
        Add to Cart
      </Button>
      <Button variant="outline" className="full-button mb-5" asChild>
        <Link to="/chat" search={{ listing: item.id }}>
          <Icon name="social-02-comment-bubble" />
          Message seller
        </Link>
      </Button>
      {offerOpen && (
        <Panel>
          <label htmlFor="offer">
            Your offer · {money(Math.ceil(item.price_cents * 0.4))}–{money(item.price_cents)}
          </label>
          <div className="chat-input">
            <input
              id="offer"
              type="number"
              step=".01"
              value={offer}
              onChange={(e) => setOffer(e.target.value)}
              placeholder="Offer in USD"
            />
            <Button
              onClick={async () => {
                const u = requireUser();
                if (!u) return;
                const amount = Math.round(Number(offer) * 100);
                if (!validOffer(item.price_cents, amount)) {
                  toast.error("Offer must be 40–100% of the price");
                  return;
                }
                const ok = await run(
                  () =>
                    supabase
                      .from("offers")
                      .insert({ buyer_id: u.id, listing_id: item.id, amount_cents: amount }),
                  "Offer sent · valid for 24 hours",
                );
                if (ok) setOfferOpen(false);
              }}
            >
              Send offer
            </Button>
          </div>
        </Panel>
      )}
      <Panel featured>
        <div className="protection">
          <Icon name="admin-03-shield-check" />
          <div>
            <b>Buyer Protection</b>
            <p>If the item never arrives, you get a full refund. No hidden conditions.</p>
            <p className="mt-2">
              The seller has 24 hours to send the item. You then have 48 hours to confirm delivery
              before the payment is released. Demo escrow, no real money.
            </p>
          </div>
        </div>
      </Panel>
      <Tabs tabs={["Description", "Price History"]} active={tab} onChange={setTab} />
      {tab === "Description" ? (
        <p className="leading-7 mb-6">
          {item.description || "The seller has not written a description for this item yet."}
        </p>
      ) : tab === "Price History" ? (
        <Panel>
          <div className="flex items-center justify-between gap-3 mb-3">
            <b>Price History</b>
            <span className="text-muted-foreground text-xs">Last 30 days · demo data</span>
          </div>
          <PriceChart />
        </Panel>
      ) : null}
      <SavedReviews listingId={item.id} {...(seller ? { seller } : {})} />
      <Section title="Similar Items" to="/browse">
        <div className="item-grid">
          {data.listings
            .filter((l) => l.id !== item.id && l.quantity > 0 && l.game_id === item.game_id)
            .slice(0, 4)
            .map((l) => (
              <ItemCard key={l.id} item={l} small />
            ))}
        </div>
      </Section>
    </>
  );
}
function compactSales(n: number) {
  return new Intl.NumberFormat("en-US").format(n);
}
export function CartScreen() {
  const { data } = useSuspenseQuery(marketplaceQuery);
  const { cart, updateCart, requireUser, refresh } = useMarket();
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
      <PageTitle
        title="Your"
        highlight="Cart"
        subtitle="Review your items before checkout"
        icon="marketplace-02-shopping-cart"
      />
      {!items.length ? (
        <Empty title="Your cart is waiting" text="Find something you love and keep it here." />
      ) : (
        <>
          {[...new Set(items.map((c) => c.item?.seller_id ?? ""))].map((sellerId, index) => (
            <div key={sellerId}>
              <p className="text-xs text-muted-foreground mb-2">
                Order {index + 1} · from @
                {data.profiles.find((p) => p.id === sellerId)?.username ?? "seller"} · one order
                per seller
              </p>
          {items.filter((c) => c.item?.seller_id === sellerId).map(
            ({ cart: c, item }) =>
              item && (
                <Panel key={item.id}>
                  <div className="cart-row">
                    <img className="item-image" src={listingImage(item)} alt={item.name} />
                    <div>
                      <h3>{item.name}</h3>
                      <p className="text-muted-foreground text-xs">
                        {data.games.find((g) => g.id === item.game_id)?.name}
                      </p>
                      <p className="text-xs mt-2">
                        @{data.profiles.find((p) => p.id === item.seller_id)?.username}
                      </p>
                      <strong className="item-price text-primary money mt-2">
                        {money(item.price_cents)}
                      </strong>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Remove ${item.name}`}
                      onClick={() => updateCart(item.id, 0)}
                    >
                      <Trash2 size={18} />
                    </Button>
                    <div className="cart-controls">
                      <Quantity value={c.quantity} onChange={(n) => updateCart(item.id, n)} />
                    </div>
                  </div>
                </Panel>
              ),
          )}
            </div>
          ))}
          <div className="chat-input mb-5">
            <input
              aria-label="Creator code"
              placeholder="Enter creator code"
              value={code}
              onChange={(e) => {
                setCode(e.target.value.toUpperCase());
                setApplied(false);
              }}
            />
            <Button
              variant="outline"
              onClick={async () => {
                if (!requireUser()) return;
                const { error } = await supabase.rpc("apply_creator_code", { creator_code: code });
                if (!error) {
                  setApplied(true);
                  toast.success("Creator code permanently applied");
                } else toast.error(error.message);
              }}
            >
              {applied ? <Check /> : "Apply"}
            </Button>
          </div>
          <Panel>
            <div className="summary-row">
              <span>Subtotal</span>
              <b className="money">{money(total)}</b>
            </div>
            <div className="summary-row text-muted-foreground">
              <span className="flex items-center gap-2">
                Fees <Info size={14} />
              </span>
              <span>$0.00</span>
            </div>
            <div className="summary-row summary-total">
              <span>Total</span>
              <span className="text-primary money">{money(total)}</span>
            </div>
          </Panel>
          <h2 className="section-title">Payment Method</h2>
          <div className="payment-grid">
            <div className="payment-card selected">
              <Icon name="marketplace-12-paypal-style" />
              <b>PayPal</b>
              <small>Demo checkout</small>
            </div>
            {["Robux via Gamepass", "Amazon Gift Card"].map((n) => (
              <div className="payment-card opacity-50" aria-disabled="true" key={n}>
                <Icon name="marketplace-11-credit-card" />
                <b>{n}</b>
                <small>Not available in demo</small>
              </div>
            ))}
          </div>
          <p className="flex items-center gap-2 text-xs text-muted-foreground mb-3">
            <Icon name="admin-03-shield-check" />
            Escrow protection: each seller's payment is held until you confirm delivery. Demo
            mode, no real money.
          </p>
          <Button className="full-button mb-4" asChild>
            <Link to="/checkout">
              Continue to checkout — {money(total)}
            </Link>
          </Button>
          <Button
            className="full-button"
            disabled={busy}
            onClick={async () => {
              if (!requireUser()) return;
              setBusy(true);
              let ok = false;
              try {
                await checkoutCart({ data: { key: crypto.randomUUID() } });
                toast.success("Demo payment complete — held in escrow");
                refresh();
                ok = true;
              } catch (e) {
                toast.error(e instanceof Error ? e.message : "Checkout failed");
              }
              setBusy(false);
              if (ok) void navigate({ to: "/orders" });
            }}
          >
            <Icon name="marketplace-12-paypal-style" />
            {busy ? "Processing demo payment..." : `Pay with PayPal — ${money(total)}`}
          </Button>
          <p className="flex justify-center items-center gap-2 text-xs text-muted-foreground mt-4">
            <Icon name="admin-03-shield-check" />
            Money held in escrow until you confirm delivery
          </p>
          <p className="text-center text-xs text-muted-foreground mt-3">Demo mode, no real money</p>
        </>
      )}
    </>
  );
}
export function OrdersScreen() {
  const { data } = useSuspenseQuery(marketplaceQuery);
  const { orders, user, run } = useMarket();
  return (
    <>
      <PageTitle
        title="My"
        highlight="Orders"
        subtitle="Track your orders and manage your purchases"
      />
      <div className="flex gap-3 mb-5">
        <Button asChild>
          <Link to="/sell">
            <Icon name="marketplace-16-sell-arrow-up" />
            Sell an Item
          </Link>
        </Button>
        <Button variant="outline" asChild>
          <Link to="/cart">
            <Icon name="marketplace-02-shopping-cart" />
            Your Cart
          </Link>
        </Button>
      </div>
      {!orders.length ? (
        <Empty
          title="Your next trade starts here"
          text="Your purchases and sales will appear here, protected by escrow."
          icon="marketplace-18-trade-swap"
        />
      ) : (
        orders.map((o) => {
          const item = data.listings.find((l) => l.id === o.listing_id);
          return (
            <Panel key={o.id}>
              <div className="cart-row">
                <img className="item-image" src={listingImage(item)} alt={item?.name} />
                <div>
                  <h3>{item?.name}</h3>
                  <p className="text-xs text-muted-foreground">
                    {data.games.find((g) => g.id === item?.game_id)?.name}
                  </p>
                  <p className="mt-2 text-xs">
                    @{data.profiles.find((p) => p.id === o.seller_id)?.username}
                  </p>
                </div>
                <b className="text-primary money">{money(o.amount_cents)}</b>
              </div>
              <div className="status-pill w-full mt-5">
                <Icon
                  name={
                    o.status === "released" ? "admin-18-check-circle" : "marketplace-24-hourglass"
                  }
                />
                {o.status === "paid_escrow"
                  ? "Waiting for seller to send"
                  : o.status === "sent"
                    ? "Delivered — confirm within 48h"
                    : o.status === "released"
                      ? "Delivery confirmed · money released"
                      : o.status === "disputed"
                        ? "Dispute open"
                        : o.status}
              </div>
              <div className="timeline">
                {["Paid in escrow", "Seller sends item", "Buyer confirms", "Money released"].map(
                  (s, i) => (
                    <div
                      key={s}
                      className={
                        i <= (o.status === "released" ? 3 : o.status === "sent" ? 2 : 1)
                          ? "done"
                          : ""
                      }
                    >
                      <Icon
                        name={
                          [
                            "admin-03-shield-check",
                            "marketplace-20-package-box",
                            "admin-18-check-circle",
                            "marketplace-09-dollar-coin",
                          ][i] ?? "admin-18-check-circle"
                        }
                      />
                      {s}
                    </div>
                  ),
                )}
              </div>
              {o.status === "sent" && o.confirm_deadline && (
                <Panel featured>
                  <span>
                    {o.buyer_id === user?.id ? "You have" : "Buyer has"}{" "}
                    <b className="text-primary">
                      <Countdown until={o.confirm_deadline} />
                    </b>{" "}
                    left to confirm delivery
                  </span>
                  {o.buyer_id === user?.id && (
                    <p className="text-xs text-muted-foreground mt-2">
                      {canExtend(o)
                        ? `You can extend by 48 hours (${3 - o.confirm_extensions} of 3 extensions left).`
                        : o.confirm_extensions >= 3
                          ? "All 3 extensions used."
                          : "You can extend by 48 hours during the last 12 hours, up to 3 times."}
                    </p>
                  )}
                </Panel>
              )}
              {o.status === "paid_escrow" && (
                <Panel featured>
                  <span>
                    Seller has{" "}
                    <b className="text-primary">
                      <Countdown until={o.send_deadline} />
                    </b>{" "}
                    left to send
                  </span>
                </Panel>
              )}
              <div className="action-row">
                <Button asChild>
                  <Link to="/chat/$id" params={{ id: o.id }}>
                    <Icon name="social-02-comment-bubble" />
                    Chat with seller
                  </Link>
                </Button>
                {o.status === "sent" && o.buyer_id === user?.id ? (
                  <Button
                    onClick={() =>
                      run(
                        () => supabase.rpc("order_action", { order_id: o.id, action: "confirm" }),
                        "Delivery confirmed — seller paid",
                      )
                    }
                  >
                    <Check />
                    Confirm Delivery
                  </Button>
                ) : o.status === "paid_escrow" && o.seller_id === user?.id ? (
                  <Button
                    onClick={() =>
                      run(
                        () => supabase.rpc("order_action", { order_id: o.id, action: "send" }),
                        "Marked as sent",
                      )
                    }
                  >
                    Mark as Sent
                  </Button>
                ) : (
                  <Button variant="outline" asChild>
                    <Link to="/dispute" search={{ order: o.id }}>
                      Report a problem
                    </Link>
                  </Button>
                )}
              </div>
              {o.status === "sent" && o.buyer_id === user?.id && canExtend(o) && (
                <Button
                  variant="outline"
                  className="full-button mt-3"
                  onClick={() =>
                    run(
                      () => supabase.rpc("order_action", { order_id: o.id, action: "extend" }),
                      "Confirmation window extended by 48 hours",
                    )
                  }
                >
                  Extend by 48 hours
                </Button>
              )}
              {o.status === "released" && o.buyer_id === user?.id && <ReviewForm orderId={o.id} />}
            </Panel>
          );
        })
      )}
    </>
  );
}
export function WalletScreen() {
  const { user, spend, cash, pending, entries, requireUser, run } = useMarket();
  const [amount, setAmount] = useState("10.00");
  const cents = Math.round(Number(amount || 0) * 100);
  const oldest = entries
    .filter(
      (e) =>
        e.account_id.endsWith(":cash") &&
        e.amount_cents > 0 &&
        new Date(e.available_at).getTime() <= Date.now(),
    )
    .at(-1);
  const days =
    cash > 0 && oldest
      ? Math.max(0, Math.floor((Date.now() - new Date(oldest.available_at).getTime()) / 86400000))
      : 0;
  return (
    <>
      <PageTitle
        title="Your"
        highlight="Wallet"
        subtitle="A balance built for your next upgrade"
        icon="marketplace-10-wallet"
      />
      <Panel featured>
        <div className="flex items-center gap-2 text-muted-foreground">
          <Icon name="marketplace-10-wallet" />
          Total Balance
        </div>
        <div className="balance money">{money(user ? spend + cash + pending : 0)}</div>
        <p className="text-xs text-muted-foreground">Demo mode, no real money</p>
      </Panel>
      <div className="form-grid">
        <Panel>
          <b>Spend-only</b>
          <p className="text-primary text-2xl font-bold money my-3">{money(user ? spend : 0)}</p>
          <p className="text-xs text-muted-foreground">Top-ups and earnings</p>
        </Panel>
        <Panel>
          <b>Withdrawable</b>
          <p className="text-primary text-2xl font-bold money my-3">{money(cash)}</p>
          <p className="text-xs text-muted-foreground">Sales and transferred funds</p>
          {pending > 0 && (
            <p className="text-gold text-xs mt-3">{money(pending)} pending · Steam 7-day hold</p>
          )}
        </Panel>
      </div>
      <Panel>
        <label htmlFor="wallet-amount">Amount in USD</label>
        <input
          id="wallet-amount"
          type="number"
          min="0.01"
          max="1000"
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
        <div className="summary-row mt-3">
          <span>Move {money(cents)}</span>
          <span className="text-muted-foreground">Tax {money(transferTax(cents))} (10%)</span>
        </div>
        <div className="summary-row">
          <b>You receive</b>
          <b className="text-primary money">{money(cents - transferTax(cents))}</b>
        </div>
        <Button
          variant="outline"
          className="full-button mt-3"
          onClick={() => {
            if (requireUser())
              void run(
                () =>
                  supabase.rpc("wallet_action", {
                    action: "transfer",
                    cents,
                    key: crypto.randomUUID(),
                  }),
                "Balance transferred after 10% tax",
              );
          }}
        >
          <Icon name="marketplace-18-trade-swap" />
          Transfer to withdrawable
        </Button>
      </Panel>
      <div className="action-row">
        <Button
          onClick={() => {
            if (requireUser())
              void run(
                () =>
                  supabase.rpc("wallet_action", {
                    action: "topup",
                    cents,
                    key: crypto.randomUUID(),
                  }),
                "PayPal demo top-up complete",
              );
          }}
        >
          <Icon name="marketplace-12-paypal-style" />
          Top up with PayPal
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            if (requireUser())
              void run(
                () =>
                  supabase.rpc("wallet_action", {
                    action: "withdraw",
                    cents,
                    key: crypto.randomUUID(),
                  }),
                "Demo withdrawal to CashPlus complete",
              );
          }}
        >
          <Icon name="marketplace-15-payout-hand" />
          Withdraw to CashPlus
        </Button>
      </div>
      <Panel className={`warning ${days >= 28 ? "warning-urgent" : ""}`}>
        <b>
          {days >= 28
            ? "Day 28 alert: withdraw to CashPlus now"
            : days >= 25
              ? "Day 25 alert: withdraw to CashPlus soon"
              : days >= 20
                ? "Day 20 alert: plan your CashPlus withdrawal"
                : "30-day CashPlus rule"}
        </b>
        <p className="mt-2">
          {cash > 0
            ? `Day ${days} of 30 · ${Math.max(0, 30 - days)} days left to withdraw your earliest available earnings to CashPlus.`
            : "Withdrawals go to CashPlus (Morocco). Money received in the Moroccan PayPal account must leave PayPal within 30 days, so withdraw it to CashPlus before day 30."}
        </p>
        <p className="mt-2 text-xs">
          Alerts on day 20, day 25 and day 28. Demo mode, no real money is moved.
        </p>
        <Button
          variant="outline"
          className="full-button mt-3"
          disabled={cash <= 0}
          onClick={() => {
            if (requireUser())
              void run(
                () =>
                  supabase.rpc("wallet_action", {
                    action: "withdraw",
                    cents: cash,
                    key: crypto.randomUUID(),
                  }),
                "All available funds withdrawn in demo",
              );
          }}
        >
          Withdraw all to CashPlus
        </Button>
      </Panel>
      <Section title="Transaction History">
        {entries.filter((e) => e.account_id.endsWith(":spend") || e.account_id.endsWith(":cash"))
          .length ? (
          entries
            .filter((e) => e.account_id.endsWith(":spend") || e.account_id.endsWith(":cash"))
            .map((e) => (
              <div className="summary-row border-b items-center" key={e.id}>
                <span className="flex items-center gap-2">
                  <Icon
                    name={
                      e.amount_cents > 0
                        ? "marketplace-17-buy-arrow-down"
                        : "marketplace-16-sell-arrow-up"
                    }
                  />
                  <span className="text-xs">{e.description}</span>
                </span>
                <b
                  className={`money ${e.amount_cents > 0 ? "text-primary" : "text-muted-foreground"}`}
                >
                  {e.amount_cents > 0 ? "+" : "−"}
                  {money(Math.abs(e.amount_cents))}
                </b>
              </div>
            ))
        ) : (
          <p className="text-muted-foreground text-xs">Sign in to view your transactions.</p>
        )}
      </Section>
    </>
  );
}
async function compressImage(file: File) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 900 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Could not process this image"))),
      "image/webp",
      0.82,
    ),
  );
}

