import { Link, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery, useQuery } from "@tanstack/react-query";
import { useState, useEffect, type FormEvent } from "react";
import { Eye, EyeOff, Send, Check, Copy, LogOut, Star, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  PageTitle,
  Panel,
  Icon,
  Avatar,
  Verified,
  Tabs,
  ItemCard,
  FollowButton,
  Creator,
  ShareButton,
  Section,
  Empty,
} from "@/components/marketplace-ui";
import { useMarket } from "@/components/marketplace-provider";
import { marketplaceQuery, money, compact, relativeTime, competitionRanks } from "@/lib/marketplace";
import { asset } from "@/lib/assets";
import { listingImage } from "@/lib/listing-image";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { toast } from "sonner";
import { PriceChart } from "./commerce";
import { MoneyInput } from "@/components/marketplace-ui";
import { savedReviewsQuery } from "@/components/marketplace-social";
import {
  SavedReviews,
  ProfileFollowing,
  PrivateProof,
  PostActivity,
} from "@/components/marketplace-social";
import { adminOverview } from "@/lib/marketplace.functions";
export function AuthScreen() {
  const [tab, setTab] = useState("Login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [username, setUsername] = useState("");
  const [show, setShow] = useState(false);
  const [terms, setTerms] = useState(false);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const { user } = useMarket();
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (tab === "Register" && password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    setBusy(true);
    try {
      const result =
        tab === "Login"
          ? await supabase.auth.signInWithPassword({ email, password })
          : await supabase.auth.signUp({
              email,
              password,
              options: { data: { username }, emailRedirectTo: window.location.origin },
            });
      if (result.error) throw result.error;
      if (result.data.session) {
        toast.success("Welcome to Muvasy");
        void navigate({ to: "/" });
      } else toast.success("Check your email to confirm your account.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Please try again");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="auth-panel">
      <div className="auth-wordmark"><span className="wordmark"><img src={asset("wordmark")} alt="muvasy" /></span></div>
      <h1>
        Welcome to <span className="text-primary">Muvasy</span>
      </h1>
      {user ? (
        <Panel>
          <p className="mb-4">You’re signed in as {user.email}.</p>
          <Button variant="outline" onClick={() => supabase.auth.signOut()}>
            <LogOut />
            Sign out
          </Button>
        </Panel>
      ) : (
        <>
          <Tabs tabs={["Login", "Register"]} active={tab} onChange={setTab} />
          <form onSubmit={submit}>
            {tab === "Register" && (
              <div className="form-field">
                <label htmlFor="username">Username</label>
                <input
                  required
                  id="username"
                  minLength={3}
                  maxLength={24}
                  pattern="[a-zA-Z0-9_]+"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Your unique username"
                />
              </div>
            )}
            <div className="form-field">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>
            <div className="form-field">
              <label htmlFor="password">Password</label>
              <div className="password-field">
                <input
                  id="password"
                  type={show ? "text" : "password"}
                  minLength={8}
                  autoComplete={tab === "Login" ? "current-password" : "new-password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                />
                <Button
                  variant="ghost"
                  size="icon"
                  type="button"
                  aria-label={show ? "Hide password" : "Show password"}
                  onClick={() => setShow(!show)}
                >
                  {show ? <EyeOff /> : <Eye />}
                </Button>
              </div>
            </div>
            {tab === "Register" && (
              <div className="form-field">
                <label htmlFor="confirm-password">Confirm Password</label>
                <input
                  id="confirm-password"
                  type="password"
                  minLength={8}
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Enter your password again"
                />
              </div>
            )}
            {tab === "Register" && (
              <label className="check-row">
                <input
                  required
                  type="checkbox"
                  checked={terms}
                  onChange={(e) => setTerms(e.target.checked)}
                />
                I agree to the{" "}
                <Link to="/terms" className="text-primary">
                  Terms of Service
                </Link>
              </label>
            )}
            <Button type="submit" className="full-button" disabled={busy}>
              {busy ? "Please wait..." : tab === "Login" ? "Sign In" : "Create Account"}
            </Button>
          </form>
          <div className="text-center text-muted-foreground text-xs my-6">Or continue with</div>
          <Button
            className="full-button google-button"
            variant="outline"
            onClick={async () => {
              const result = await lovable.auth.signInWithOAuth("google", {
                redirect_uri: window.location.origin,
              });
              if (result.error) toast.error(result.error.message);
              else if (!result.redirected) void navigate({ to: "/" });
            }}
          >
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
              />
            </svg>
            Continue with Google
          </Button>
          <p className="text-center text-xs text-muted-foreground mt-6">
            New accounts automatically follow <span className="text-primary">@muvasy</span>
          </p>
        </>
      )}
    </div>
  );
}
export function ProfileScreen({ username }: { username: string }) {
  const { data } = useSuspenseQuery(marketplaceQuery);
  const { user } = useMarket();
  const profile = data.profiles.find((p) => p.username === username.replace("@", ""));
  const [tab, setTab] = useState("Shop");
  const custom = useQuery({
    queryKey: ["shop", profile?.id],
    enabled: !!profile,
    queryFn: async () => {
      const { data } = await supabase
        .from("shop_customizations")
        .select("*")
        .eq("user_id", profile?.id ?? "")
        .maybeSingle();
      return data;
    },
  });
  const profileReviews = useQuery(savedReviewsQuery(undefined, profile?.id));
  if (!profile)
    return <Empty title="Profile not found" text="This player has not joined Muvasy yet." />;
  const socialLinks = typeof profile.social_links === "object" && profile.social_links !== null && !Array.isArray(profile.social_links)
    ? profile.social_links as Record<string, string>
    : {};
  const sellerReviews = profileReviews.data?.length ?? data.reviews.filter((r) => r.seller_id === profile.id).length;
  const profileBadges = [
    ...(data.posts.some((p) => p.user_id === profile.id) ? [["Creator", "social-24-creator-star"]] : []),
    ...(profile.verified ? [["VIP", "social-22-vip-badge"]] : []),
    ...(typeof socialLinks["YouTube"] === "string" ? [["YouTuber", "social-23-youtuber-badge"]] : []),
    ...(profile.sales_count >= 100 ? [["Top Seller", "social-25-top-seller-crown"]] : []),
  ];
  return (
    <div className={`theme-${custom.data?.theme ?? "Emerald"}`}>
      <div className="profile-banner">
        <img src={asset("hero")} alt="Original emerald shop artwork" />
      </div>
      <div className="profile-top">
        <Avatar name={profile.avatar_key} />
        <div>
          <h1 className="flex items-center gap-2">
            {custom.data?.shop_name || profile.display_name}
            {profile.verified && <Verified large />}
          </h1>
          <span className="text-muted-foreground">@{profile.username}</span>
        </div>
      </div>
      <div className="badge-row profile-badges">
        {profileBadges.map(([name, icon]) => (
          <span className={`profile-badge badge-${name?.toLowerCase().replace(" ", "-")}`} key={name}>
            <Icon art name={icon ?? ""} />
            {name}
          </span>
        ))}
      </div>
      <div className="profile-stats">
        {[
          [compact(profile.followers_count), "Followers"],
          [compact(profile.following_count), "Following"],
          [compact(profile.sales_count), "Sales"],
          [
            profile.sales_count > 0 && sellerReviews > 0
              ? Number(profile.rating).toFixed(1)
              : "—",
            profile.sales_count > 0 && sellerReviews > 0
              ? `Rating · ${sellerReviews} ${sellerReviews === 1 ? "review" : "reviews"}`
              : "No reviews yet",
          ],
        ].map(([value, label]) => (
          <div key={label}>
            <strong>{value}</strong>
            <span>{label}</span>
          </div>
        ))}
      </div>
      <p className="text-muted-foreground leading-6 mb-5">{profile.bio}</p>
      <div className="flex gap-3">
        <FollowButton profile={profile} />
        <Button variant="outline" onClick={() => {
          setTab("Shop");
          window.setTimeout(() => document.getElementById("profile-shop")?.scrollIntoView({ behavior: "smooth" }), 0);
        }}>
          <Icon name="marketplace-01-shopping-bag" />
          Visit Shop
        </Button>
        <ShareButton />
      </div>
      {profile.id === user?.id && (
        <div className="action-row">
          <Button variant="outline" asChild>
            <Link to="/customize">Customize Shop</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link to="/auth">Account settings</Link>
          </Button>
        </div>
      )}
      <Tabs tabs={["Shop", "Posts", "Reviews", "Following"]} active={tab} onChange={setTab} />
      {tab === "Shop" ? (
        <div id="profile-shop"><Section title="Shop" to="/browse">
          <div className="item-grid profile-grid">
            {data.listings
              .filter((l) => l.seller_id === profile.id)
              .map((l) => (
                <ItemCard key={l.id} item={l} small />
              ))}
          </div>
        </Section></div>
      ) : tab === "Posts" ? (
        data.posts
          .filter((p) => p.user_id === profile.id)
          .map((p) => (
            <Panel key={p.id}>
              <p className="leading-7">{p.body}</p>
              <small className="text-muted-foreground">{relativeTime(p.created_at)}</small>
            </Panel>
          ))
      ) : tab === "Following" ? (
        <ProfileFollowing profileId={profile.id} profiles={data.profiles} />
      ) : (
        <SavedReviews sellerId={profile.id} seller={profile} />
      )}
      <Section title="Linked Accounts">
        <div className="flex flex-wrap gap-2">
          {["Roblox", "Discord", "YouTube", "TikTok", "Instagram", "X"].map((n) => {
            const linked = typeof socialLinks[n] === "string";
            return (
              <span className={`game-chip ${linked ? "text-primary" : "text-muted-foreground"}`} key={n}>
                {n} · {linked ? <><Check size={12} /> {handleOf(socialLinks[n] ?? "")}</> : "Not linked yet"}
              </span>
            );
          })}
        </div>
      </Section>
    </div>
  );
}
export function FeedScreen() {
  const { data } = useSuspenseQuery(marketplaceQuery);
  const { requireUser, run } = useMarket();
  const [body, setBody] = useState("");
  return (
    <>
      <PageTitle
        title="The"
        highlight="Community"
        subtitle="The finds, the wins, and the people behind every trade"
      />
      <Panel>
        <label htmlFor="post">What’s happening?</label>
        <textarea
          id="post"
          maxLength={500}
          rows={3}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Share your latest find..."
        />
        <div className="flex justify-end mt-3">
          <Button
            disabled={!body.trim()}
            onClick={async () => {
              const u = requireUser();
              if (!u) return;
              const ok = await run(
                () => supabase.from("posts").insert({ user_id: u.id, body }),
                "Post shared",
              );
              if (ok) setBody("");
            }}
          >
            <Icon name="social-18-create-plus" />
            Post
          </Button>
        </div>
      </Panel>
      <Section title="Follow Suggestions">
        <div className="follow-suggestions scroll-row">
          {data.profiles.slice(0, 5).map((p) => (
            <Creator key={p.id} profile={p} />
          ))}
        </div>
        <p className="scroll-hint">Scroll sideways for more creators →</p>
      </Section>
      {data.posts.filter((p) => data.profiles.some((pr) => pr.id === p.user_id)).map((p) => {
        const profile = data.profiles.find((pr) => pr.id === p.user_id);
        const related = data.listings.find((l) => l.seller_id === p.user_id && l.quantity > 0) ?? data.listings.find((l) => l.quantity > 0);
        return (
          <Panel key={p.id}>
            <div className="post-head">
              <Avatar name={profile?.avatar_key ?? profile?.username ?? "seller"} />
              <div>
                <strong className="flex items-center gap-2">
                  @{profile?.username}
                  {profile?.verified && <Verified />}
                </strong>
                <small>{relativeTime(p.created_at)}</small>
              </div>
            </div>
            <p className="post-text">{p.body}</p>
            {related && (
              <div className="max-w-52 mt-4">
                <ItemCard item={related} />
                <Button variant="outline" size="sm" className="w-full mt-2" asChild>
                  <Link to="/browse" search={{ q: related.name }}>Buy similar</Link>
                </Button>
              </div>
            )}
            <PostActivity postId={p.id} />
            <Button
              variant="ghost"
              size="sm"
              onClick={async () => {
                await navigator.clipboard.writeText(`${window.location.origin}/feed`);
                toast.success("Community link copied");
              }}
            >
              <Icon name="social-03-share-arrow" />
              Share
            </Button>
          </Panel>
        );
      })}
    </>
  );
}
export function ChatScreen({ id }: { id: string }) {
  const { data } = useSuspenseQuery(marketplaceQuery);
  const { orders, user, run } = useMarket();
  const order = orders.find((o) => o.id === id);
  const [body, setBody] = useState("");
  const [proof, setProof] = useState<File | null>(null);
  const [sending, setSending] = useState(false);
  const [report, setReport] = useState(false);
  const [reason, setReason] = useState("");
  const messages = useQuery({
    queryKey: ["messages", id],
    enabled: !!order,
    queryFn: async () => {
      const { data } = await supabase
        .from("messages")
        .select("*")
        .eq("order_id", id)
        .order("created_at")
        .limit(100);
      return data ?? [];
    },
  });
  if (!order)
    return (
      <Empty
        title="Order chat"
        text="Sign in and open a conversation from your orders."
        icon="social-02-comment-bubble"
      />
    );
  const item = data.listings.find((l) => l.id === order.listing_id);
  return (
    <>
      <PageTitle title="Trade" highlight="Chat" />
      {order.status === "disputed" && (
        <Panel className="text-destructive">
          <b>Dispute open</b>
          <p className="mt-2 text-xs">Your payment stays in escrow while this is reviewed.</p>
        </Panel>
      )}
      <Panel>
        <div className="seller-panel">
          <Icon name="marketplace-20-package-box" />
          <div>
            <h3>{item?.name}</h3>
            <p>@{data.profiles.find((p) => p.id === order.seller_id)?.username}</p>
          </div>
          <span className="status-pill ml-auto">
            {order.status === "released" ? "Released" : "In escrow"}
          </span>
        </div>
      </Panel>
      <div className="min-h-72 py-4">
        {messages.data?.length ? (
          messages.data.map((m) => (
            <div className={`chat-bubble ${m.sender_id === user?.id ? "mine" : ""}`} key={m.id}>
              {m.body}
              {m.attachment_path && <PrivateProof path={m.attachment_path} />}
              <div className="text-xs opacity-60 mt-2">{relativeTime(m.created_at)}</div>
            </div>
          ))
        ) : (
          <p className="text-center text-muted-foreground text-xs my-10">
            No messages yet. Say hello to start your trade.
          </p>
        )}
      </div>
      <form
        className="chat-input"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!user || (!body.trim() && !proof)) return;
          setSending(true);
          let path: string | null = null;
          if (proof) {
            path = `${user.id}/${crypto.randomUUID()}`;
            const { error } = await supabase.storage.from("order-proofs").upload(path, proof);
            if (error) {
              toast.error(error.message);
              setSending(false);
              return;
            }
          }
          if (
            await run(
              () =>
                supabase
                  .from("messages")
                  .insert({
                    order_id: id,
                    sender_id: user.id,
                    body: body.trim() || "Image proof",
                    attachment_path: path,
                  }),
              "Message sent",
            )
          ) {
            setBody("");
            setProof(null);
            void messages.refetch();
          }
          setSending(false);
        }}
      >
        <input
          aria-label="Message"
          placeholder="Write a message..."
          value={body}
          onChange={(e) => setBody(e.target.value)}
        />
        <Button type="submit" size="icon" disabled={sending} aria-label="Send message">
          <Send />
        </Button>
      </form>
      <div className="flex items-center gap-2 my-3">
        <input
          hidden
          id="order-proof"
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (
              file &&
              file.size <= 10 * 1024 * 1024 &&
              ["image/png", "image/jpeg", "image/webp"].includes(file.type)
            )
              setProof(file);
            else toast.error("Choose a PNG, JPG or WEBP under 10MB");
          }}
        />
        <Button
          variant="outline"
          type="button"
          onClick={() => document.getElementById("order-proof")?.click()}
        >
          <Icon name="social-11-image-picture" />
          Attach proof
        </Button>
        {proof && <span className="text-xs truncate">{proof.name}</span>}
        <Button
          variant="ghost"
          size="icon"
          aria-label="Refresh messages"
          onClick={() => messages.refetch()}
        >
          <Icon name="admin-33-history" />
        </Button>
      </div>
      <div className="action-row">
        {order.seller_id === user?.id && (
          <Button
            disabled={order.status !== "paid_escrow"}
            onClick={() =>
              run(
                () => supabase.rpc("order_action", { order_id: id, action: "send" }),
                "Marked as sent",
              )
            }
          >
            Mark as Sent
          </Button>
        )}
        <Button variant="outline" className="text-destructive" onClick={() => setReport(!report)}>
          Report a problem
        </Button>
      </div>
      {report && (
        <Panel>
          <label htmlFor="reason">What happened?</label>
          <textarea
            id="reason"
            rows={3}
            minLength={10}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Describe the issue (at least 10 characters)"
          />
          <Button
            className="mt-3"
            disabled={reason.trim().length < 10}
            onClick={async () => {
              if (
                await run(
                  () => supabase.rpc("order_action", { order_id: id, action: "dispute", reason }),
                  "Dispute opened — money remains protected",
                )
              ) {
                const lastProof = messages.data
                  ?.filter((m) => m.sender_id === user?.id && m.attachment_path)
                  .at(-1)?.attachment_path;
                if (lastProof)
                  await supabase.rpc("attach_dispute_proof", {
                    target_order: id,
                    proof_path: lastProof,
                  });
                setReport(false);
              }
            }}
          >
            Open dispute
          </Button>
        </Panel>
      )}
    </>
  );
}
export function LeaderboardScreen() {
  const { data } = useSuspenseQuery(marketplaceQuery);
  const [tab, setTab] = useState("Creators");
  const [game, setGame] = useState("pet-sim");
  const profiles = [...data.profiles]
    .filter((p) => !p.flagged && (tab === "Creators" || p.sales_count > 0))
    .sort((a, b) => {
      const difference =
        tab === "Creators"
          ? b.followers_count - a.followers_count
          : b.sales_count - a.sales_count;
      return difference || a.username.localeCompare(b.username);
    });
  const metric = (p: (typeof profiles)[number]) =>
    tab === "Creators" ? p.followers_count : p.sales_count;
  const ranks = competitionRanks(profiles.map(metric));
  const podium = [profiles[0], profiles[1], profiles[2]];
  return (
    <>
      <PageTitle
        title="Muvasy"
        highlight="Leaderboard"
        subtitle="The creators and traders raising the game"
        icon="marketplace-28-trophy"
      />
      <Tabs tabs={["Creators", "Traders"]} active={tab} onChange={setTab} />
      <p className="text-xs text-muted-foreground mb-4">
        {tab === "Creators"
          ? "Creators are ranked by followers, including the official @muvasy account."
          : "Traders are ranked by completed sales; equal sales share a rank."}
      </p>
      <div className="podium">
        {podium.map(
          (p, i) =>
            p && (
              <div key={p.id} className={`podium-${i + 1}`}>
                <Icon
                  name={i === 0 ? "marketplace-28-trophy" : "marketplace-29-gold-medal"}
                  className="mx-auto mb-3"
                />
                <Avatar name={p.avatar_key} />
                <h3>@{p.username}</h3>
                <b className={i === 0 ? "text-gold" : "text-muted-foreground"}>#{ranks[i]}</b>
                <p className="text-xs text-muted-foreground mt-2">
                  {compact(tab === "Creators" ? p.followers_count : p.sales_count)}{" "}
                  {tab === "Creators" ? "followers" : "sales"}
                </p>
              </div>
            ),
        )}
      </div>
      {profiles.slice(3, 10).map((p, i) => (
        <Link
          className="rank-row"
          key={p.id}
          to="/$username"
          params={{ username: `@${p.username}` }}
        >
          <b className="text-muted-foreground">{ranks[i + 3]}</b>
          <Avatar name={p.avatar_key} />
          <span className="flex gap-2 items-center">
            @{p.username}
            {p.verified && <Verified />}
          </span>
          <b className="text-primary">
            {compact(tab === "Creators" ? p.followers_count : p.sales_count)}
          </b>
        </Link>
      ))}
      <div className="mt-8">
        <Section title="Item Values">
          <select
            aria-label="Item values game"
            value={game}
            onChange={(e) => setGame(e.target.value)}
            className="mb-4"
          >
            {data.games.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
          {data.listings
            .filter((l) => l.game_id === game)
            .slice(0, 6)
            .map((l) => (
              <Link key={l.id} to="/listing/$id" params={{ id: l.id }} className="rank-row">
                <Icon name="marketplace-07-diamond-gem" />
                <img
                  src={listingImage(l)}
                  className="rounded-lg w-11 h-11 object-cover"
                  alt={l.name}
                />
                <span>{l.name}</span>
                <b className="money text-primary">{money(l.price_cents)}</b>
              </Link>
            ))}
        </Section>
      </div>
    </>
  );
}
export function CreatorScreen() {
  const [period, setPeriod] = useState("30D");
  const { requireUser, user, run } = useMarket();
  const { data } = useSuspenseQuery(marketplaceQuery);
  const [withdrawAmount, setWithdrawAmount] = useState("10.00");
  const codeQuery = useQuery({
    queryKey: ["creator-code", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data } = await supabase
        .from("creator_codes")
        .select("code")
        .eq("user_id", user?.id ?? "")
        .maybeSingle();
      return data?.code ?? null;
    },
  });
  const earnings = useQuery({
    queryKey: ["creator-earnings", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("creator_earnings")
        .select("amount_cents")
        .eq("user_id", user?.id ?? "")
        .order("created_at", { ascending: false })
        .limit(100);
      if (error) throw error;
      return data?.reduce((n, e) => n + e.amount_cents, 0) ?? 0;
    },
  });
  const creatorCode = user ? codeQuery.data : "CLIPQUEEN";
  const age = Math.min(
    30,
    Math.floor(
      (Date.now() -
        new Date(
          data.profiles.find((p) => p.id === user?.id)?.created_at ?? new Date(),
        ).getTime()) /
        86400000,
    ),
  );
  if (!user)
    return (
      <Panel className="text-center">
        <h1 className="text-xl font-bold">Sign in to view your Creator Dashboard</h1>
        <p className="mt-2 text-muted-foreground">Your creator code, views and earnings are private to your account.</p>
        <Button className="full-button mt-4" onClick={() => requireUser()}>Sign in</Button>
      </Panel>
    );
  return (
    <>
      <PageTitle
        title="Creator"
        highlight="Dashboard"
        subtitle="Your community. Your impact. Your rewards."
        icon="social-08-play"
      />
      <Panel featured>
        <p className="text-muted-foreground text-xs mb-3">YOUR CREATOR CODE</p>
        <div className="flex items-center justify-between">
          <b className="text-xl text-primary">{creatorCode ?? "Not registered"}</b>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Copy creator code"
            onClick={async () => {
              if (!user) {
                toast("Sign in to create your own creator code");
                return;
              }
              if (!creatorCode) {
                const { error } = await supabase.rpc("enroll_creator");
                if (error) {
                  toast.error(error.message);
                  return;
                }
                void codeQuery.refetch();
                toast.success("Creator code created");
              } else {
                await navigator.clipboard.writeText(creatorCode);
                toast.success("Creator code copied");
              }
            }}
          >
            <Copy />
          </Button>
        </div>
      </Panel>
      <div className="stat-grid">
        {[
          ["Demo Views", "124.5K", "social-08-play"],
          ["Demo Referred Sales", "42", "marketplace-01-shopping-bag"],
          ["Demo Earnings", "$62.25", "marketplace-08-gold-coin"],
          ["Sales Commission", money(earnings.data ?? 0), "marketplace-26-growth-chart"],
        ].map(([label, value, icon]) => (
          <div className="stat-tile" key={label}>
            <Icon name={icon ?? ""} />
            <strong>{value}</strong>
            <span>{label}</span>
          </div>
        ))}
      </div>
      <Section title="Earnings Breakdown">
        <Panel>
          {[
            ["US views", "$0.50 / 1,000"],
            ["EU views", "$0.30 / 1,000"],
            ["Arab views", "$0.15 / 1,000"],
            ["Sales commission", "5% of platform commission"],
          ].map(([label, value]) => (
            <div className="summary-row text-xs" key={label}>
              <span>{label}</span>
              <b>{value}</b>
            </div>
          ))}
          <p className="text-xs text-muted-foreground mt-3">
            View counts and earnings shown above are demo data.
          </p>
        </Panel>
      </Section>
      <Section title="Earnings Overview">
        <Tabs tabs={["7D", "30D", "90D"]} active={period} onChange={setPeriod} />
        <Panel>
          <PriceChart />
        </Panel>
      </Section>
      <Section title="Top Videos">
        <Panel>
          <div className="seller-panel">
            <Icon name="social-07-video-camera" />
            <div>
              <b>The rarest pets in my collection</b>
              <p className="mt-2">48.2K views · Demo data</p>
            </div>
          </div>
        </Panel>
      </Section>
      <Panel featured>
        <h3 className="mb-4 font-bold">Withdrawal eligibility</h3>
        {[
          { rule: `Withdrawal amount: ${withdrawAmount} · $10 minimum / $100 maximum`, done: Number(withdrawAmount) >= 10 && Number(withdrawAmount) <= 100 },
          { rule: `Account age: ${age} / 30 days`, done: age >= 30 },
          { rule: "Real views only; views count 30 days after posting", done: false },
          { rule: "View earnings pay as balance first", done: true },
          { rule: "Monthly platform sales: $0 / $5,000", done: false },
          { rule: "Creator fund: 50% of real monthly commission; excess queues", done: true },
          { rule: "5% sales commission pays cash from day one", done: true },
        ].map((item) => (
          <p className={`flex items-start gap-2 text-xs leading-6 mb-2 ${item.done ? "text-primary" : "text-muted-foreground"}`} key={item.rule}>
            <Icon className="!w-5 !h-5" name={item.done ? "admin-18-check-circle" : "marketplace-24-hourglass"} />
            {item.rule}
          </p>
        ))}
        <details className="text-xs mt-4 text-muted-foreground">
          <summary className="cursor-pointer">Full rules</summary>
          <p className="leading-6 mt-3">
            Only genuine activity qualifies. View cash is unlocked after the monthly sales
            threshold, within the creator fund cap. Queued earnings carry forward. Fraudulent views
            do not qualify.
          </p>
        </details>
      </Panel>
      <label htmlFor="creator-withdraw">Withdrawal amount · $10–$100</label>
      <MoneyInput
        id="creator-withdraw"
        value={withdrawAmount}
        onValueChange={setWithdrawAmount}
      />
      <Button
        className="full-button mt-3"
        onClick={() => {
          if (requireUser())
            void run(
              () =>
                supabase.rpc("creator_withdraw", {
                  cents: Math.round(Number(withdrawAmount) * 100),
                  key: crypto.randomUUID(),
                }),
              "Demo creator withdrawal complete",
            );
        }}
      >
        <Icon name="marketplace-15-payout-hand" />
        Withdraw earnings
      </Button>
    </>
  );
}
export function CustomizeScreen() {
  const { user, requireUser, run } = useMarket();
  const { data: marketData } = useSuspenseQuery(marketplaceQuery);
  const ownProfile = marketData.profiles.find((p) => p.id === user?.id);
  const [theme, setTheme] = useState("Emerald");
  const [tab, setTab] = useState("Backdrop");
  const [name, setName] = useState("");
  const [badge, setBadge] = useState("Creator");
  const [frame, setFrame] = useState("Classic");
  const [extras, setExtras] = useState<string[]>([]);
  useEffect(() => {
    if (user)
      void supabase
        .from("shop_customizations")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle()
        .then(({ data }) => {
          if (data) {
            setTheme(data.theme);
            setName(data.shop_name);
            setBadge(data.badge);
            setFrame(data.frame);
            setExtras(data.extras);
          }
        });
  }, [user]);
  if (!user)
    return (
      <Empty
        title="Sign in to customize your shop"
        text="Choose from Emerald, Royal, Neon, Ocean and Ember themes once you are signed in."
      />
    );
  return (
    <div>
      <PageTitle
        title="Customize"
        highlight="Shop"
        subtitle="Make your corner of Muvasy unmistakably yours"
        icon="social-27-paint-palette"
      />
      <div className={`theme-${theme}`}>
        <Panel featured>
          <div className="seller-panel">
            <Avatar name={ownProfile?.avatar_key ?? user?.id ?? "player"} />
            <div>
              <h2 className="text-xl font-bold">{name || ownProfile?.display_name || "Your Shop"}</h2>
              <p className="text-primary mt-2">
                {badge} · {frame} frame
              </p>
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-4">{extras.join(" · ")}</p>
        </Panel>
      </div>
      <h2 className="section-title">Choose a Theme</h2>
      <div className="theme-options">
        {["Emerald", "Royal", "Neon", "Ocean", "Ember"].map((t) => (
          <Button
            key={t}
            variant="outline"
            className={`theme-choice theme-${t} ${theme === t ? "selected" : ""}`}
            onClick={() => setTheme(t)}
            aria-pressed={theme === t}
          >
            {theme === t && <Check className="theme-check" size={15} />}
            <span className="swatch" />
            {t}
          </Button>
        ))}
      </div>
      <Tabs tabs={["Backdrop", "Name", "Badge", "Frame"]} active={tab} onChange={setTab} />
      <Panel>
        {tab === "Name" ? (
          <>
            <label htmlFor="shop-name">Shop name</label>
            <input
              id="shop-name"
              maxLength={40}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your shop name"
            />
          </>
        ) : tab === "Badge" ? (
          <>
            <label htmlFor="shop-badge">Shop badge</label>
            <select id="shop-badge" value={badge} onChange={(e) => setBadge(e.target.value)}>
              <option>Creator</option>
              <option>Collector</option>
              <option>Trader</option>
            </select>
          </>
        ) : tab === "Frame" ? (
          <>
            <label htmlFor="shop-frame">Avatar frame</label>
            <select id="shop-frame" value={frame} onChange={(e) => setFrame(e.target.value)}>
              <option>Classic</option>
              <option>Emerald glow</option>
              <option>Gold ring</option>
            </select>
          </>
        ) : (
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => toast("Your selected theme is applied to the backdrop.")}
            >
              Solid color
            </Button>
            <Button
              variant="outline"
              onClick={() => toast("Your shop preview uses the original emerald artwork.")}
            >
              Original artwork
            </Button>
          </div>
        )}
      </Panel>
      <Section title="Seasonal Extras">
        <div className="form-grid">
          {[
            "Santa hat",
            "Holly wreath",
            "Candy cane",
            "Fairy lights",
            "Snowy banner",
            "Presents",
          ].map((e) => (
            <label className="check-row" key={e}>
              <input
                type="checkbox"
                checked={extras.includes(e)}
                onChange={() =>
                  setExtras(extras.includes(e) ? extras.filter((x) => x !== e) : [...extras, e])
                }
              />
              {e}
            </label>
          ))}
        </div>
      </Section>
      <Button
        className="full-button"
        onClick={() => {
          const u = requireUser();
          if (u)
            void run(
              () =>
                supabase
                  .from("shop_customizations")
                  .upsert({ user_id: u.id, theme, shop_name: name, badge, frame, extras }),
              "Shop settings saved",
            );
        }}
      >
        <Check />
        Save to my shop
      </Button>
    </div>
  );
}
export function AdminScreen() {
  const { user, run } = useMarket();
  const [tab, setTab] = useState("Users");
  const [decision, setDecision] = useState("");
  const overview = useQuery({
    queryKey: ["admin", user?.id],
    enabled: !!user,
    retry: false,
    queryFn: () => adminOverview(),
  });
  return (
    <>
      <PageTitle
        title="Admin"
        highlight="Dashboard"
        subtitle="Keep every trade fair and every player protected"
        icon="admin-03-shield-check"
      />
      {!user || overview.error ? (
        <Panel>
          <Icon name="admin-08-lock" />
          <h2 className="text-xl font-bold mt-3">Administrator access required</h2>
          <p className="text-muted-foreground mt-3 text-sm">
            This area is restricted to authorized administrators.
          </p>
          <Button variant="outline" asChild className="mt-5">
            <Link to="/auth">Sign in</Link>
          </Button>
        </Panel>
      ) : (
        <>
          <div className="stat-grid">
            {[
              [
                "Total Sales",
                money(overview.data?.orders.reduce((n, o) => n + o.amount_cents, 0) ?? 0),
              ],
              ["Orders", overview.data?.orders.length ?? 0],
              ["Dispute Rate", `${overview.data?.disputes.length ?? 0} open`],
              ["Tax Collected", "$0.00"],
            ].map(([label, value]) => (
              <div className="stat-tile" key={label}>
                <Icon name="marketplace-27-bar-chart" />
                <strong>{value}</strong>
                <span>{label}</span>
              </div>
            ))}
          </div>
          <Tabs
            tabs={["Users", "Orders", "Disputes", "Fraud Flags", "Reports"]}
            active={tab}
            onChange={setTab}
          />
          <Panel>
            {overview.isLoading ? (
              <p className="text-muted-foreground">Loading admin records...</p>
            ) : tab === "Users" ? (
              overview.data?.users.map((p) => (
                <div className="admin-row" key={p.id}>
                  <b>@{p.username}</b>
                  <span>{p.sales_count} sales</span>
                  <span>{p.flagged ? "Flagged" : "Active"}</span>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={p.id === user.id}
                    onClick={async () => {
                      if (
                        await run(
                          () =>
                            supabase.rpc("flag_user", { target_user: p.id, flagged: !p.flagged }),
                          p.flagged ? "User unflagged" : "User flagged",
                        )
                      )
                        void overview.refetch();
                    }}
                  >
                    {p.flagged ? "Unflag" : "Flag"}
                  </Button>
                </div>
              ))
            ) : tab === "Orders" ? (
              overview.data?.orders.map((o) => (
                <div className="admin-row" key={o.id}>
                  <b>#{o.id.slice(0, 8)}</b>
                  <span>{money(o.amount_cents)}</span>
                  <span>{o.status}</span>
                </div>
              ))
            ) : tab === "Disputes" ? (
              overview.data?.disputes.length ? (
                overview.data.disputes.map((d) => (
                  <div key={d.id}>
                    <b>#{d.order_id.slice(0, 8)}</b>
                    <p>{d.reason}</p>
                    {d.evidence && <PrivateProof path={d.evidence} />}
                    <p>{d.status}</p>
                    {d.status === "open" && (
                      <>
                        <label className="mt-3" htmlFor={`decision-${d.id}`}>
                          Written decision
                        </label>
                        <textarea
                          id={`decision-${d.id}`}
                          value={decision}
                          onChange={(e) => setDecision(e.target.value)}
                          minLength={10}
                          rows={2}
                        />
                        <div className="flex flex-wrap gap-2 my-3">
                          {[
                            { label: "Pay seller", action: "pay_seller" },
                            { label: "Refund buyer", action: "refund_buyer" },
                            { label: "Split 50/50", action: "split" },
                          ].map((a) => (
                            <Button
                              key={a.action}
                              variant="outline"
                              disabled={decision.trim().length < 10}
                              onClick={async () => {
                                if (
                                  await run(
                                    () =>
                                      supabase.rpc("resolve_dispute", {
                                        target_order: d.order_id,
                                        action: a.action,
                                        written_decision: decision,
                                      }),
                                    "Dispute resolved",
                                  )
                                ) {
                                  setDecision("");
                                  void overview.refetch();
                                }
                              }}
                            >
                              {a.label}
                            </Button>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground">No open disputes.</p>
              )
            ) : (
              <p className="text-muted-foreground">No {tab.toLowerCase()} to review.</p>
            )}
          </Panel>
        </>
      )}
      <p className="text-primary text-xs flex items-center gap-2">
        <Icon name="admin-18-check-circle" />
        Platform Online
      </p>
    </>
  );
}
export function InfoScreen({ kind }: { kind: "about" | "terms" | "help" }) {
  const content = {
    about: {
      title: "About Muvasy",
      intro: "A community marketplace for game-item collectors and traders. Muvasy is currently a demonstration marketplace. No real money is moved.",
      sections: [
        [
          "Trade with confidence",
          "Muvasy is currently a demonstration marketplace. No real money is moved. Demo payments are held in escrow: the seller has 24 hours to send and the buyer has 48 hours to confirm delivery.",
        ],
        [
          "Built around people",
          "Discover creators, follow your favorite shops, and share your latest finds.",
        ],
      ],
    },
    terms: {
      title: "Terms of Service",
      intro: "Muvasy is currently a demonstration marketplace. No real money is moved.",
      sections: [
        [
          "Demo payments",
          "PayPal top-ups, checkouts and withdrawals are simulations. No live payment accounts are connected.",
        ],
        [
          "Fair trading",
          "Sellers have 24 hours to send. Buyers have 48 hours to confirm delivery. A dispute requires a written reason, and an admin decides it within 24 hours. The order stays protected until the decision.",
        ],
        [
          "Fees",
          "Seller commission is 10%. Buyer fees are $0. Spend-only transfers to withdrawable incur 10% tax, rounded up to the cent.",
        ],
        [
          "Game policies",
          "Only list items you own and may transfer under the relevant game’s rules. Muvasy is not affiliated with the games listed.",
        ],
      ],
    },
    help: {
      title: "Help Center",
      intro: "A little help for your next trade.",
      sections: [
        [
          "How do I buy an item?",
          "Open a listing, add it to your cart, and complete the demo PayPal checkout. Find the order under Trade.",
        ],
        [
          "How do I sell?",
          "Select Sell in the bottom navigation or Sell an Item in the sidebar. Upload an image, choose the game and enter your item details.",
        ],
        [
          "Something went wrong?",
          "Open your order chat and choose Report a problem. Write the reason for the dispute; an admin reviews the evidence and decides within 24 hours.",
        ],
      ],
    },
  }[kind];
  return (
    <>
      <PageTitle title={content.title} subtitle={content.intro} />
      {content.sections.map(([title, text]) => (
        <section className="section" key={title}>
          <h2 className="section-title mb-4">{title}</h2>
          <p className="text-muted-foreground leading-7">{text}</p>
        </section>
      ))}
    </>
  );
}

function handleOf(link: string) {
  const m = link.match(/@[\w.-]+/);
  return m ? m[0] : link.replace(/^https?:\/\/(www\.)?/, "");
}
