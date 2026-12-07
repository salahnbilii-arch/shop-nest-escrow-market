import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import {
  Bell,
  ChevronDown,
  Gamepad2,
  Gift,
  Package,
  Home,
  MessageCircle,
  PanelLeftClose,
  PanelLeftOpen,
  Palette,
  Plus,
  Search,
  ShoppingCart,
  Store,
  Trophy,
  UserRound,
  Users,
  WalletCards,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar } from "./marketplace-ui";
import { Notifications, UnreadCount } from "./marketplace-social";
import { useMarket } from "./marketplace-provider";
import { money } from "@/lib/marketplace";
import { asset } from "@/lib/assets";

const primaryNav = [
  { label: "Home", to: "/" as const, icon: Home },
  { label: "Browse", to: "/browse" as const, icon: Search },
  { label: "Trade", to: "/orders" as const, icon: Gamepad2 },
  { label: "Wallet", to: "/wallet" as const, icon: WalletCards },
];

export function MarketplaceShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { user, spend } = useMarket();
  const [search, setSearch] = useState("");
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const username = user
    ? String(user.user_metadata["username"] ?? `player_${user.id.slice(0, 8)}`).toLowerCase()
    : "";
  const active = (label: string, path: string) =>
    label === "Trade"
      ? ["/orders", "/cart", "/checkout", "/chat", "/dispute"].some((p) => pathname.startsWith(p))
      : label === "Profile"
        ? pathname.startsWith("/@")
        : pathname === path;
  const profileLink = (className: string, bottom = false) =>
    user ? (
      <Link
        to="/$username"
        params={{ username: `@${username}` }}
        className={`${className} ${active("Profile", "") ? "active" : ""}`}
        title="Profile"
      >
        <UserRound className={bottom ? "bottom-ui-icon" : "nav-ui-icon"} />
        {!collapsed && <span>Profile</span>}
      </Link>
    ) : (
      <Link to="/auth" className={className} title="Sign in">
        <UserRound className={bottom ? "bottom-ui-icon" : "nav-ui-icon"} />
        {!collapsed && <span>{bottom ? "Profile" : "Sign in"}</span>}
      </Link>
    );

  return (
    <div className="app-shell">
      <header className="topbar">
        <Link to="/" className="brand" aria-label="Muvasy home">
          <span className="wordmark">
            <img src={asset("wordmark")} alt="muvasy" />
          </span>
        </Link>
        <form
          className="search-field"
          onSubmit={(e) => {
            e.preventDefault();
            void navigate({ to: "/browse", search: { q: search } });
          }}
        >
          <Search />
          <input
            aria-label="Search items, games, sellers"
            placeholder="Search items, games, sellers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </form>
        <div className="header-actions">
          <Notifications />
          {user ? (
            <>
              <Link to="/wallet" className="header-wallet money">
                <WalletCards size={17} />
                {money(spend)}
                <ChevronDown size={10} />
              </Link>
              <Link
                to="/$username"
                params={{ username: `@${username}` }}
                aria-label="Your profile"
              >
                <Avatar name={username} />
              </Link>
            </>
          ) : (
            <Link to="/auth" className="guest-signin" aria-label="Sign in">
              <span className="generic-avatar" aria-hidden="true">
                <UserRound size={18} />
              </span>
              <span>Sign in</span>
            </Link>
          )}
        </div>
      </header>
      <div className={`app-body ${collapsed ? "sidebar-collapsed" : ""}`}>
        <aside className="sidebar">
          <Button
            variant="ghost"
            size="icon"
            aria-label={collapsed ? "Expand navigation" : "Collapse navigation"}
            onClick={() => setCollapsed(!collapsed)}
          >
            {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
          </Button>
          {primaryNav.map((n) => {
            const NavIcon = n.icon;
            return (
              <Link
                key={n.label}
                to={n.to}
                className={`nav-link ${active(n.label, n.to) ? "active" : ""}`}
                title={n.label}
              >
                <NavIcon className="nav-ui-icon" />
                {!collapsed && n.label}
              </Link>
            );
          })}
          {profileLink("nav-link")}
          <div className="sidebar-secondary">
            {[
              { label: "Community", to: "/feed" as const, icon: MessageCircle },
              { label: "Leaderboard", to: "/leaderboard" as const, icon: Trophy },
              { label: "Creators", to: "/creators" as const, icon: Users },
              { label: "Sell an Item", to: "/sell" as const, icon: Plus },
              { label: "My Orders", to: "/orders" as const, icon: Package },
              { label: "Your Cart", to: "/cart" as const, icon: ShoppingCart },
              { label: "Customize Shop", to: "/customize" as const, icon: Palette },
            ].map((n) => {
              const NavIcon = n.icon;
              return (
                <Link
                  key={n.to}
                  className={`nav-link ${pathname === n.to ? "active" : ""}`}
                  to={n.to}
                  title={n.label}
                >
                  <NavIcon className="nav-ui-icon" />
                  {!collapsed && n.label}
                </Link>
              );
            })}
          </div>
        </aside>
        <main className="main-content">
          {children}
          <footer className="footer">
            <Link to="/" className="wordmark" aria-label="Muvasy home">
              <img src={asset("wordmark")} alt="muvasy" />
            </Link>
            <Link to="/about">About</Link>
            <Link to="/terms">Terms</Link>
            <Link to="/help">Help</Link>
            <Link to="/creators">Creators</Link>
            <Link to="/orders">Orders</Link>
            <Link to="/values">Values</Link>
            <Link to="/gift-rain">
              <Gift size={12} /> Gift Rain
            </Link>
            <span className="footer-note">Demo mode, no real money</span>
          </footer>
        </main>
      </div>
      <nav className="bottom-nav" aria-label="Main navigation">
        <Link to="/" className={pathname === "/" ? "active" : ""}>
          <Home className="bottom-ui-icon" />
          <span>Home</span>
        </Link>
        <Link to="/browse" className={pathname === "/browse" ? "active" : ""}>
          <Search className="bottom-ui-icon" />
          <span>Search</span>
        </Link>
        <Link to="/sell" className={`sell-nav ${pathname === "/sell" ? "active" : ""}`}>
          <span className="sell-plus">
            <Plus size={28} strokeWidth={2} />
          </span>
          <span>Sell</span>
        </Link>
        <Link
          to="/notifications"
          className={pathname === "/notifications" ? "active" : ""}
          aria-label="Notifications"
        >
          <span className="notification-icon">
            <Bell className="bottom-ui-icon" />
            <UnreadCount />
          </span>
          <span>Notifications</span>
        </Link>
        {profileLink("bottom-profile", true)}
      </nav>
    </div>
  );
}
