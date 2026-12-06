import { Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState, useEffect, type ReactNode } from "react";
import { Star, ArrowRight, Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { asset } from "@/lib/assets";
import { listingImage } from "@/lib/listing-image";
import { marketplaceQuery, money, compact, type Listing, type Profile } from "@/lib/marketplace";
import { useMarket } from "./marketplace-provider";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
export function Icon({ name, className = "" }: { name: string; className?: string }) {
  const url = asset(name);
  return url ? (
    <img className={`icon-art ${className}`} src={url} alt="" aria-hidden="true" />
  ) : (
    <span className={`icon-art bg-muted rounded-lg ${className}`} aria-hidden="true" />
  );
}
export function Avatar({ name = "clipqueen" }: { name?: string }) {
  return (
    <span className="avatar-wrap">
      <img className="avatar" src={asset(name) ?? asset("clipqueen")} alt={`${name} avatar`} />
    </span>
  );
}
export function Verified() {
  return <img className="verified-icon" src={asset("social-21-verified-badge")} alt="Verified" />;
}
export function Section({
  title,
  children,
  to,
}: {
  title: string;
  children: ReactNode;
  to?: "/browse" | "/leaderboard" | "/feed";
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
        <div className="item-price money">
          <Icon name="marketplace-08-gold-coin" />
          {money(item.price_cents)}
        </div>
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
    if (user)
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
        if (!u) return;
        if (profile.id === u.id) return;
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
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  if (now === null) return <span className="money">--h --m</span>;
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
