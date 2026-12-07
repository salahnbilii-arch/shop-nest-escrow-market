import { Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { ArrowRight, ChevronRight, Check, Eye, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Section, ItemCard, Creator, Icon, Countdown, Panel } from "@/components/marketplace-ui";
import { marketplaceQuery, compact } from "@/lib/marketplace";
import { asset } from "@/lib/assets";
import { useMarket } from "@/components/marketplace-provider";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export function HomeScreen() {
  const { data } = useSuspenseQuery(marketplaceQuery);
  const { requireUser, run } = useMarket();
  const [addGame, setAddGame] = useState(false);
  const [newGame, setNewGame] = useState("");
  const [platform, setPlatform] = useState("Roblox");
  const gameOrder = ["pet-sim", "adopt-me", "blox-fruits", "garden", "mystery", "brainrot"];
  const games = gameOrder
    .map((id) => data.games.find((g) => g.id === id))
    .filter((g) => g !== undefined);
  const creators = ["clipqueen", "dreamtrade", "protrader", "muvasyshop", "muvasy"]
    .map((n) => data.profiles.find((p) => p.username === n))
    .filter((p) => p !== undefined);
  const weeklyCreators = ["zenix", "luxtrade", "voidtrader"]
    .map((n) => data.profiles.find((p) => p.username === n))
    .filter((p) => p !== undefined);
  const tomorrow = new Date();
  tomorrow.setUTCHours(23, 0, 0, 0);
  if (tomorrow.getTime() <= Date.now()) tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);

  async function submitGame(e: FormEvent) {
    e.preventDefault();
    if (!requireUser()) return;
    const id = newGame.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    if (!id) {
      toast.error("Enter a game name");
      return;
    }
    const ok = await run(
      () => supabase.from("games").insert({ id, name: newGame.trim(), platform, payout_hold_days: platform === "Steam" ? 7 : 0 }),
      "Game added",
    );
    if (ok) {
      setNewGame("");
      setAddGame(false);
    }
  }

  return (
    <>
      <section className="hero">
        <img className="hero-art" src={asset("hero")} alt="Original crowned game pet, sword and fruit artwork" />
        <div className="hero-copy">
          <h1>Trade game<br />items <em>safely</em></h1>
          <p>Buy and sell Pet Sim 99, Adopt Me,<br />Blox Fruits and more — with escrow protection</p>
          <div className="hero-actions">
            <Button asChild><Link to="/browse"><ChevronRight size={17} />Start Trading</Link></Button>
            <Button variant="outline" asChild><Link to="/sell"><Plus size={17} />Sell an Item</Link></Button>
          </div>
        </div>
        <div className="carousel-dots"><span className="carousel-dot active" /><span className="carousel-dot" /><span className="carousel-dot" /></div>
      </section>
      <Section title="Popular Games" to="/browse">
        <div className="games-row scroll-row">
          {games.map((g) => (
            <Link key={g.id} className="game-card" to="/browse" search={{ game: g.id }}>
              <img src={asset(g.art_key)} alt={g.name} />
              <div className="game-info"><div className="game-name">{g.name}</div><div className="game-views"><Eye size={11} />{compact(g.views_count)}</div></div>
            </Link>
          ))}
          <Button className="game-card flex flex-col items-center justify-center gap-3" variant="outline" onClick={() => setAddGame(!addGame)} aria-expanded={addGame}>
            <Plus /><span className="text-xs">Add a game</span>
          </Button>
        </div>
        <p className="scroll-hint">Scroll sideways for more games →</p>
        {addGame && (
          <Panel className="mt-4">
            <form onSubmit={submitGame}>
              <label htmlFor="home-new-game">Game name</label>
              <input id="home-new-game" required value={newGame} onChange={(e) => setNewGame(e.target.value)} placeholder="Game name" />
              <label htmlFor="home-platform" className="mt-3">Platform</label>
              <select id="home-platform" value={platform} onChange={(e) => setPlatform(e.target.value)}><option>Roblox</option><option>Steam</option><option>Other</option></select>
              {platform === "Steam" && <p className="text-gold text-xs mt-3" role="note">Steam 7-day payout hold: your earnings unlock 7 days after the buyer confirms.</p>}
              <Button type="submit" className="mt-4"><Check />Add game</Button>
            </form>
          </Panel>
        )}
      </Section>
      <Section title="Trending Listings" to="/browse">
        <div className="item-grid">{data.listings.filter((l) => l.quantity > 0).slice(0, 8).map((item) => <ItemCard key={item.id} item={item} />)}</div>
      </Section>
      <Section title="Top Creators" to="/creators">
        <div className="creators-row">{creators.map((p) => <Creator key={p.id} profile={p} />)}</div>
      </Section>
      <Link className="gift-banner" to="/gift-rain">
        <img className="gift-art" src={asset("gift-art")} alt="Glowing gift box" />
        <div><p>Next Gift Rain in</p><strong><Countdown until={tomorrow.toISOString()} /> <span className="text-sm">— 19 × $1 demo gifts</span></strong></div>
        <Icon name="marketplace-04-gift-box" />
      </Link>
      <Link className="gift-banner" to="/gift-rain">
        <Icon name="marketplace-28-trophy" />
        <div><p>Next Weekly $100 Draw in</p><strong><Countdown until={nextWeeklyDraw().toISOString()} /> <span className="text-sm">— Sundays 23:00 UTC</span></strong></div>
      </Link>
      <Section title="How it works">
        <div className="steps">
          {[
            { icon: "admin-03-shield-check", title: "1. Buy", text: "Demo money held in escrow, no real money" },
            { icon: "marketplace-20-package-box", title: "2. Seller sends the item in-game", text: "Within 24 hours" },
            { icon: "admin-18-check-circle", title: "3. Confirm receipt and the seller gets paid", text: "Within 48 hours of delivery" },
          ].map((step) => <div className="step" key={step.title}><Icon name={step.icon} /><div><b>{step.title}</b><p>{step.text}</p></div></div>)}
        </div>
      </Section>
      <Section title="This week on Muvasy">
        <Link className="gift-banner" to="/gift-rain">
          <Icon className="mx-auto" name="marketplace-28-trophy" />
          <div><p>Weekly community draw</p><strong>$100 in demo balance</strong><p className="text-xs">Enter once for this week's draw</p></div>
          <ArrowRight size={18} />
        </Link>
      </Section>
      <Section title="Creators of the Week" to="/creators">
        <div className="creators-row">{weeklyCreators.map((p) => <Creator key={p.id} profile={p} />)}</div>
      </Section>
    </>
  );
}

function nextWeeklyDraw() {
  const d = new Date();
  d.setUTCHours(23, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() + ((7 - d.getUTCDay()) % 7));
  if (d.getTime() <= Date.now()) d.setUTCDate(d.getUTCDate() + 7);
  return d;
}
