import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { Search, ChevronDown, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Icon, Avatar } from "./marketplace-ui";
import { useMarket } from "./marketplace-provider";
import { money } from "@/lib/marketplace";
import { asset } from "@/lib/assets";
import { Notifications } from "./marketplace-social";
const nav = [
  { label: "Home", to: "/" as const, icon: "social-16-home" },
  { label: "Browse", to: "/browse" as const, icon: "social-17-browse-grid" },
  { label: "Trade", to: "/orders" as const, icon: "marketplace-18-trade-swap" },
  { label: "Wallet", to: "/wallet" as const, icon: "marketplace-10-wallet" },
  { label: "Profile", to: "/$username" as const, icon: "social-19-user-profile" },
];
export function MarketplaceShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { user, spend } = useMarket();
  const [search, setSearch] = useState("");
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const username = user
    ? String(user.user_metadata["username"] ?? `player_${user.id.slice(0, 8)}`).toLowerCase()
    : "clipqueen";
  const active = (label: string, path: string) =>
    label === "Trade"
      ? ["/orders", "/sell", "/cart", "/chat"].some((p) => pathname.startsWith(p))
      : label === "Profile"
        ? pathname.startsWith("/@")
        : pathname === path;
  return (
    <div className="app-shell">
      <header className="topbar">
        <Link to="/" className="brand" aria-label="Muvasy home">
          <img className="brand-mark" src={asset("v-mark")} alt="" />
          <span className="wordmark"><img src={asset("wordmark")} alt="muvasy" /></span>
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
          <Link to="/wallet" className="header-wallet money">
            <Icon name="marketplace-10-wallet" />
            {money(user ? spend : 2450)}
            <ChevronDown size={10} />
          </Link>
          <Link
            to={user ? "/$username" : "/auth"}
            params={{ username: `@${username}` }}
            aria-label={user ? "Your profile" : "Sign in"}
          >
            <Avatar />
          </Link>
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
          {nav.map((n) => (
            <Link
              key={n.label}
              to={n.to}
              params={{ username: `@${username}` }}
              className={`nav-link ${active(n.label, n.to) ? "active" : ""}`}
              title={n.label}
            >
              <Icon name={n.icon} />
              {!collapsed && n.label}
            </Link>
          ))}
          <div className="sidebar-secondary">
            {[
              { label: "Community", to: "/feed" as const, icon: "social-02-comment-bubble" },
              { label: "Leaderboard", to: "/leaderboard" as const, icon: "marketplace-28-trophy" },
              { label: "Creators", to: "/creator" as const, icon: "social-08-play" },
              { label: "Sell an Item", to: "/sell" as const, icon: "marketplace-16-sell-arrow-up" },
              { label: "Your Cart", to: "/cart" as const, icon: "marketplace-02-shopping-cart" },
              {
                label: "Customise Shop",
                to: "/customise" as const,
                icon: "social-27-paint-palette",
              },
            ].map((n) => (
              <Link
                key={n.to}
                className={`nav-link ${pathname === n.to ? "active" : ""}`}
                to={n.to}
                title={n.label}
              >
                <Icon name={n.icon} />
                {!collapsed && n.label}
              </Link>
            ))}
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
            <Link to="/creator">Creators</Link>
            <span className="footer-note">Demo mode, no real money</span>
          </footer>
        </main>
      </div>
      <nav className="bottom-nav" aria-label="Main navigation">
        {nav.map((n) => (
          <Link
            key={n.label}
            to={n.to}
            params={{ username: `@${username}` }}
            className={active(n.label, n.to) ? "active" : ""}
          >
            <Icon name={n.icon} />
            <span>{n.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
