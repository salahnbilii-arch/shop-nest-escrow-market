import { Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState, useEffect, useRef, type ReactNode, type InputHTMLAttributes } from "react";
import { nextMoneyEntry } from "@/lib/marketplace";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  AtSign,
  Award,
  Ban,
  BarChart3,
  Bell,
  BellOff,
  Calendar,
  Camera,
  CheckCircle2,
  CircleDollarSign,
  Coins,
  Copy,
  CreditCard,
  Crown,
  Dices,
  Eye,
  EyeOff,
  FileCheck2,
  FileX2,
  Flag,
  Flame,
  Frame,
  Gamepad2,
  Gavel,
  Gem,
  Gift,
  Grid2X2,
  HandCoins,
  Handshake,
  Hash,
  Heart,
  History,
  Home,
  Hourglass,
  Image,
  KeyRound,
  Landmark,
  Link2,
  LockKeyhole,
  Medal,
  MessageCircle,
  MessagesSquare,
  Mic,
  Minus,
  Music,
  Package,
  Paintbrush,
  Palette,
  Play,
  Plus,
  Rocket,
  Scale,
  Search,
  SearchCheck,
  Settings,
  Share2,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  SlidersHorizontal,
  Sparkles,
  SquarePen,
  Star,
  Store,
  Sword,
  Tag,
  Timer,
  Trash2,
  Trophy,
  Truck,
  Unlock,
  UserCog,
  UserMinus,
  UserPlus,
  UserRound,
  Users,
  Video,
  WalletCards,
  XCircle,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { asset } from "@/lib/assets";
import { listingImage } from "@/lib/listing-image";
import { marketplaceQuery, money, compact, type Listing, type Profile } from "@/lib/marketplace";
import { useMarket } from "./marketplace-provider";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const lineIcons: Record<string, LucideIcon> = {
  "admin-01-ban-hammer": Ban,
  "admin-02-gavel": Gavel,
  "admin-03-shield-check": ShieldCheck,
  "admin-04-shield-alert": ShieldAlert,
  "admin-05-admin-staff": UserCog,
  "admin-06-crown": Crown,
  "admin-07-key": KeyRound,
  "admin-08-lock": LockKeyhole,
  "admin-09-unlock": Unlock,
  "admin-10-eye": Eye,
  "admin-11-eye-hidden": EyeOff,
  "admin-12-megaphone": Bell,
  "admin-13-bell": Bell,
  "admin-14-bell-muted": BellOff,
  "admin-15-report-flag": Flag,
  "admin-16-warning-triangle": ShieldAlert,
  "admin-17-prohibited": Ban,
  "admin-18-check-circle": CheckCircle2,
  "admin-19-x-circle": XCircle,
  "admin-20-trash": Trash2,
  "admin-21-edit-pencil": SquarePen,
  "admin-22-settings": Settings,
  "admin-23-sliders": SlidersHorizontal,
  "admin-24-add-user": UserPlus,
  "admin-25-remove-user": UserMinus,
  "admin-26-moderator": UserCog,
  "admin-27-users": Users,
  "admin-28-dispute-chat": MessagesSquare,
  "admin-29-justice-scales": Scale,
  "admin-30-verified-document": FileCheck2,
  "admin-31-rejected-document": FileX2,
  "admin-32-investigate-user": SearchCheck,
  "admin-33-history": History,
  "admin-34-lightning": Zap,
  "admin-35-top-moderator": Award,
  "marketplace-01-shopping-bag": ShoppingBag,
  "marketplace-02-shopping-cart": ShoppingCart,
  "marketplace-03-price-tag": Tag,
  "marketplace-04-gift-box": Gift,
  "marketplace-05-gift-rain": Gift,
  "marketplace-06-treasure-chest": Package,
  "marketplace-07-diamond-gem": Gem,
  "marketplace-08-gold-coin": Coins,
  "marketplace-09-dollar-coin": CircleDollarSign,
  "marketplace-10-wallet": WalletCards,
  "marketplace-11-credit-card": CreditCard,
  "marketplace-12-paypal-style": CreditCard,
  "marketplace-13-bank-building": Landmark,
  "marketplace-14-cash-stack": Coins,
  "marketplace-15-payout-hand": HandCoins,
  "marketplace-16-sell-arrow-up": ArrowUp,
  "marketplace-17-buy-arrow-down": ArrowDown,
  "marketplace-18-trade-swap": Handshake,
  "marketplace-19-handshake": Handshake,
  "marketplace-20-package-box": Package,
  "marketplace-21-delivery-truck": Truck,
  "marketplace-22-fast-delivery-rocket": Rocket,
  "marketplace-23-stopwatch": Timer,
  "marketplace-24-hourglass": Hourglass,
  "marketplace-25-calendar": Calendar,
  "marketplace-26-growth-chart": BarChart3,
  "marketplace-27-bar-chart": BarChart3,
  "marketplace-28-trophy": Trophy,
  "marketplace-29-gold-medal": Medal,
  "marketplace-30-ribbon-award": Award,
  "marketplace-31-trending-flame": Flame,
  "marketplace-32-rare-sparkle": Sparkles,
  "marketplace-33-gaming-sword": Sword,
  "marketplace-34-game-controller": Gamepad2,
  "marketplace-35-dice": Dices,
  "social-01-heart-like": Heart,
  "social-02-comment-bubble": MessageCircle,
  "social-03-share-arrow": Share2,
  "social-04-follow-person": UserPlus,
  "social-05-following-person": UserRound,
  "social-06-camera": Camera,
  "social-07-video-camera": Video,
  "social-08-play": Play,
  "social-09-microphone": Mic,
  "social-10-music-note": Music,
  "social-11-image-picture": Image,
  "social-12-link-chain": Link2,
  "social-13-at-sign": AtSign,
  "social-14-hashtag": Hash,
  "social-15-search": Search,
  "social-16-home": Home,
  "social-17-browse-grid": Grid2X2,
  "social-18-create-plus": Plus,
  "social-19-user-profile": UserRound,
  "social-20-followers": Users,
  "social-21-verified-badge": CheckCircle2,
  "social-22-vip-badge": Crown,
  "social-23-youtuber-badge": Play,
  "social-24-creator-star": Star,
  "social-25-top-seller-crown": Crown,
  "social-26-level-up": ArrowUp,
  "social-27-paint-palette": Palette,
  "social-28-paint-brush": Paintbrush,
  "social-29-picture-frame": Frame,
  "social-30-shop-theme-settings": Store,
};

export function Icon({
  name,
  className = "",
  art = false,
}: {
  name: string;
  className?: string;
  art?: boolean;
}) {
  if (art) {
    const url = asset(name);
    return url ? (
      <img className={`icon-art pack-icon ${className}`} src={url} alt="" aria-hidden="true" />
    ) : null;
  }
  const LineIcon = lineIcons[name] ?? Sparkles;
  return <LineIcon className={`icon-art ui-icon ${className}`} strokeWidth={1.7} aria-hidden="true" />;
}

export function Avatar({ name = "player" }: { name?: string }) {
  const url = asset(name);
  const initials = name.replace(/^@/, "").slice(0, 2).toUpperCase();
  return (
    <span className="avatar-wrap">
      {url ? (
        <img className="avatar" src={url} alt={`${name} avatar`} />
      ) : (
        <span className="avatar avatar-fallback" role="img" aria-label={`${name} avatar`}>
          {initials || <UserRound />}
        </span>
      )}
    </span>
  );
}

export function Verified({ large = false }: { large?: boolean }) {
  return (
    <img
      className={`verified-icon ${large ? "verified-large" : ""}`}
      src={asset("social-21-verified-badge")}
      alt="Verified"
    />
  );
}

export function Section({
  title,
  children,
  to,
}: {
  title: string;
  children: ReactNode;
  to?: "/browse" | "/leaderboard" | "/feed" | "/values" | "/creators";
}) {
  return (
    <section className="section">
      <header className="section-header">
        <h2 className="section-title">{title}</h2>
        {to && (
          <Button variant="ghost" size="sm" asChild>
            <Link className="see-all" to={to}>
              See all <ArrowRight size={12} />
            </Link>
          </Button>
        )}
      </header>
      {children}
    </section>
  );
}

export function ItemCard({ item, small = false }: { item: Listing; small?: boolean }) {
  const { data } = useSuspenseQuery(marketplaceQuery);
  const seller = data.profiles.find((p) => p.id === item.seller_id);
  const game = data.games.find((g) => g.id === item.game_id);
  return (
    <article className="item-card fade-up">
      <Link to="/listing/$id" params={{ id: item.id }}>
        <img className="item-image" src={listingImage(item)} alt={item.name} loading="lazy" />
      </Link>
      <div className="item-body">
        <Link to="/listing/$id" params={{ id: item.id }}>
          <h3 className="item-name">{item.name}</h3>
        </Link>
        {!small && <div className="item-game">{game?.name}</div>}
        <div className="item-price money">{money(item.price_cents)}</div>
        <div className="seller-line">
          <Link
            to="/$username"
            params={{ username: `@${seller?.username ?? "seller"}` }}
            className="seller-name"
          >
            <span>@{seller?.username}</span>
            {seller?.verified && <Verified />}
          </Link>
          <span className="rating">
            <Star />
            {Number(seller?.rating ?? 5).toFixed(1)}
          </span>
        </div>
        <Button asChild className="buy-button">
          <Link to="/listing/$id" params={{ id: item.id }}>
            Buy Now
          </Link>
        </Button>
      </div>
    </article>
  );
}

export function FollowButton({ profile }: { profile: Profile }) {
  const { requireUser, run, user } = useMarket();
  const [following, setFollowing] = useState(false);
  useEffect(() => {
    if (!user) {
      setFollowing(false);
      return;
    }
    void supabase
      .from("follows")
      .select("profile_id")
      .eq("user_id", user.id)
      .eq("profile_id", profile.id)
      .then(({ data }) => setFollowing(!!data?.length));
  }, [profile.id, user]);
  return (
    <Button
      variant="outline"
      size="sm"
      disabled={profile.id === user?.id}
      onClick={async () => {
        const u = requireUser();
        if (!u || profile.id === u.id) return;
        const ok = await run(
          () =>
            following
              ? supabase.from("follows").delete().eq("user_id", u.id).eq("profile_id", profile.id)
              : supabase.from("follows").insert({ user_id: u.id, profile_id: profile.id }),
          following ? "Unfollowed" : "Following " + profile.display_name,
        );
        if (ok) setFollowing(!following);
      }}
    >
      {following ? "Following" : "Follow"}
    </Button>
  );
}

export function Creator({ profile }: { profile: Profile }) {
  return (
    <div className="creator">
      <Link to="/$username" params={{ username: `@${profile.username}` }}>
        <Avatar name={profile.avatar_key} />
        <div className="creator-name">
          @{profile.username}
          {profile.verified && <Verified />}
        </div>
      </Link>
      <div className="creator-followers">{compact(profile.followers_count)} Followers</div>
      <FollowButton profile={profile} />
    </div>
  );
}

export function PageTitle({
  title,
  highlight,
  subtitle,
  icon,
}: {
  title: string;
  highlight?: string;
  subtitle?: string;
  icon?: string;
}) {
  return (
    <header>
      <h1 className="page-title flex items-center gap-3">
        {icon && <Icon name={icon} />}
        <span>
          {title}
          {highlight && (
            <>
              {" "}
              <em>{highlight}</em>
            </>
          )}
        </span>
      </h1>
      {subtitle && <p className="page-subtitle">{subtitle}</p>}
    </header>
  );
}

export function Panel({
  children,
  featured = false,
  className = "",
}: {
  children: ReactNode;
  featured?: boolean;
  className?: string;
}) {
  return <div className={`panel ${featured ? "featured-panel" : ""} ${className}`}>{children}</div>;
}

export function Tabs({
  tabs,
  active,
  onChange,
}: {
  tabs: string[];
  active: string;
  onChange: (tab: string) => void;
}) {
  return (
    <div className="tabs-row" role="tablist">
      {tabs.map((t) => (
        <Button
          key={t}
          variant="ghost"
          role="tab"
          aria-selected={active === t}
          className={active === t ? "active" : ""}
          onClick={() => onChange(t)}
        >
          {t}
        </Button>
      ))}
    </div>
  );
}

export function Quantity({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <div className="quantity">
      <Button
        variant="ghost"
        size="icon"
        aria-label="Decrease quantity"
        onClick={() => onChange(Math.max(1, value - 1))}
      >
        <Minus size={15} />
      </Button>
      <span>{value}</span>
      <Button
        variant="ghost"
        size="icon"
        aria-label="Increase quantity"
        onClick={() => onChange(Math.min(99, value + 1))}
      >
        <Plus size={15} />
      </Button>
    </div>
  );
}

export function Countdown({ until }: { until: string | number }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const seconds = Math.max(0, Math.floor((new Date(until).getTime() - now) / 1000));
  return (
    <span className="money">
      {Math.floor(seconds / 3600)}h {Math.floor((seconds % 3600) / 60)}m
    </span>
  );
}

export function Empty({
  title,
  text,
  icon = "marketplace-02-shopping-cart",
  action = true,
}: {
  title: string;
  text: string;
  icon?: string;
  action?: boolean;
}) {
  return (
    <div className="empty-state">
      <Icon name={icon} />
      <h2>{title}</h2>
      <p>{text}</p>
      {action && (
        <Button asChild>
          <Link to="/browse">
            Browse items <ArrowRight size={16} />
          </Link>
        </Button>
      )}
    </div>
  );
}

export function ShareButton() {
  return (
    <Button
      variant="outline"
      size="icon"
      aria-label="Share"
      onClick={async () => {
        await navigator.clipboard.writeText(window.location.href);
        toast.success("Link copied");
      }}
    >
      <Icon name="social-03-share-arrow" />
    </Button>
  );
}

export { Copy };

/** Money field whose value is always a clean string with at most 2 decimals. */
export function MoneyInput({
  value,
  onValueChange,
  ...rest
}: Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type"> & {
  value: string;
  onValueChange: (v: string) => void;
}) {
  const raw = useRef(value);
  return (
    <input
      {...rest}
      type="text"
      inputMode="decimal"
      autoComplete="off"
      value={value}
      onChange={(e) => {
        const next = nextMoneyEntry({ raw: raw.current, shown: value }, e.target.value);
        raw.current = next.raw;
        if (next.shown !== e.target.value) e.target.value = next.shown;
        onValueChange(next.shown);
      }}
    />
  );
}
