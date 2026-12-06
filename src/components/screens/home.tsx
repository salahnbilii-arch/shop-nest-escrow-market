import { Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, ChevronRight, Eye, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Section, ItemCard, Creator, Icon, Countdown } from "@/components/marketplace-ui";
import { marketplaceQuery, compact } from "@/lib/marketplace";
import { asset } from "@/lib/assets";
export function HomeScreen() {
  const { data } = useSuspenseQuery(marketplaceQuery);
  const gameOrder = ["pet-sim", "adopt-me", "blox-fruits", "garden", "mystery", "brainrot"];
  const games = gameOrder
    .map((id) => data.games.find((g) => g.id === id))
    .filter((g) => g !== undefined);
  const creators = ["clipqueen", "dreamtrade", "protrader", "zenix", "luxtrade"]
    .map((n) => data.profiles.find((p) => p.username === n))
    .filter((p) => p !== undefined);
  const tomorrow = new Date();
  tomorrow.setUTCHours(23, 0, 0, 0);
  if (tomorrow.getTime() < Date.now()) tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
  return (
    <>
      <section className="hero">
        <img
          className="hero-art"
          src={asset("hero")}
          alt="Original crowned game pet, sword and fruit artwork"
        />
        <div className="hero-copy">
          <h1>
            Trade game
            <br />
            items <em>safely</em>
          </h1>
          <p>
            Buy and sell Pet Sim 99, Adopt Me,
            <br />
            Blox Fruits and more — with escrow protection
          </p>
          <div className="hero-actions">
            <Button asChild>
              <Link to="/browse">
                <ChevronRight size={17} />
                Start Trading
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/sell">
                <Icon name="marketplace-03-price-tag" />
                Sell an Item
              </Link>
            </Button>
          </div>
        </div>
        <div className="carousel-dots">
          <span className="carousel-dot active" />
          <span className="carousel-dot" />
          <span className="carousel-dot" />
        </div>
      </section>
      <Section title="Popular Games" to="/browse">
        <div className="games-row">
          {games.map((g) => (
            <Link key={g.id} className="game-card" to="/browse" search={{ game: g.id }}>
              <img src={asset(g.art_key)} alt={g.name} />
              <div className="game-info">
                <div className="game-name">{g.name}</div>
                <div className="game-views">
                  <Eye size={11} />
                  {compact(g.views_count)}
                </div>
              </div>
            </Link>
          ))}
          <Button
            className="game-card flex flex-col items-center justify-center gap-3"
            variant="outline"
            asChild
          >
            <Link to="/sell">
              <Plus />
              <span className="text-xs">Add a game</span>
            </Link>
          </Button>
        </div>
      </Section>
      <Section title="Trending Listings" to="/browse">
        <div className="item-grid">
          {data.listings
            .filter((l) => l.quantity > 0)
            .slice(0, 8)
            .map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
        </div>
      </Section>
      <Section title="Top Creators" to="/leaderboard">
        <div className="creators-row">
          {creators.map((p) => (
            <Creator key={p.id} profile={p} />
          ))}
        </div>
      </Section>
      <Link className="gift-banner" to="/feed">
        <img className="gift-art" src={asset("gift-art")} alt="Glowing gift box" />
        <div>
          <p>Next Gift Rain in</p>
          <strong>
            <Countdown until={tomorrow.toISOString()} />{" "}
            <span className="text-sm">— up to 19 $1 demo gifts</span>
          </strong>
        </div>
        <Icon name="marketplace-04-gift-box" />
      </Link>
      <Section title="How it works">
        <div className="steps">
          {[
            { icon: "admin-03-shield-check", title: "1. Buy", text: "Money held in escrow" },
            {
              icon: "marketplace-20-package-box",
              title: "2. Seller sends the item",
              text: "A safe, personal delivery",
            },
            {
              icon: "admin-18-check-circle",
              title: "3. Confirm and seller gets paid",
              text: "Your item. Their payout.",
            },
          ].map((step) => (
            <div className="step" key={step.title}>
              <Icon name={step.icon} />
              <div>
                <b>{step.title}</b>
                <p>{step.text}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>
      <Section title="This week on Muvasy">
        <div className="gift-banner">
          <Icon className="mx-auto" name="marketplace-28-trophy" />
          <div>
            <p>Weekly community draw</p>
            <strong>$100 in demo balance</strong>
          </div>
          <Button variant="ghost" size="icon" asChild>
            <Link to="/feed" aria-label="Join weekly draw">
              <ArrowRight size={18} />
            </Link>
          </Button>
        </div>
      </Section>
      <Section title="Creators of the Week" to="/leaderboard">
        <div className="creators-row">
          {creators.slice(0, 3).map((p) => (
            <Creator key={p.id} profile={p} />
          ))}
        </div>
      </Section>
    </>
  );
}
