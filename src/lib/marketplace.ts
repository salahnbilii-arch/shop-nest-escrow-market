import { queryOptions } from "@tanstack/react-query";
import { getMarketplace } from "./marketplace.functions";
import type { Database } from "@/integrations/supabase/types";
export const marketplaceQuery = queryOptions({
  queryKey: ["marketplace"],
  queryFn: () => getMarketplace(),
  staleTime: 30_000,
});
export type Listing = Database["public"]["Tables"]["listings"]["Row"];
export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Game = Database["public"]["Tables"]["games"]["Row"];
export function money(cents: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
}
export function compact(n: number) {
  return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(
    n,
  );
}
export function competitionRanks(values: number[]) {
  return values.map((value, index) => {
    let rank = index + 1;
    for (let i = index; i > 0 && values[i] === values[i - 1]; i -= 1) rank = i;
    return rank;
  });
}
export function sellerFee(cents: number) {
  return Math.round(cents * 0.1);
}
export function normalizeSellPrice(value: string) {
  if (!value || !Number.isFinite(Number(value))) return value;
  const decimals = value.split(".")[1];
  return decimals && decimals.length > 2
    ? (Math.round((Number(value) + Number.EPSILON) * 100) / 100).toFixed(2)
    : value;
}
/**
 * Next state of a money field. `raw` keeps every typed digit so keystroke entry
 * rounds the full typed number once (99.98999… → 99.99), exactly like a paste.
 */
export function nextMoneyEntry(prev: { raw: string; shown: string }, input: string) {
  const clean = (v: string) => {
    const digits = v.replace(/[^0-9.]/g, "");
    const dot = digits.indexOf(".");
    return dot < 0 ? digits : digits.slice(0, dot + 1) + digits.slice(dot + 1).replace(/\./g, "");
  };
  const typed = clean(input);
  const appended =
    typed.length === prev.shown.length + 1 &&
    typed.startsWith(prev.shown) &&
    normalizeSellPrice(prev.raw) === prev.shown;
  const raw = appended ? clean(prev.raw + typed.slice(-1)) : typed;
  return { raw, shown: normalizeSellPrice(raw) };
}
export function typeMoney(keys: string) {
  let state = { raw: "", shown: "" };
  for (const k of keys) state = nextMoneyEntry(state, state.shown + k);
  return state.shown;
}
export function offerError(priceCents: number, value: string) {
  if (!value) return null;
  const cents = Math.round(Number(value) * 100);
  return validOffer(priceCents, cents)
    ? null
    : `Offer must be between ${money(Math.ceil(priceCents * 0.4))} and ${money(priceCents)}`;
}
export function transferTax(cents: number) {
  return Math.ceil(cents * 0.1);
}
export function validOffer(price: number, cents: number) {
  return Number.isInteger(cents) && cents >= Math.ceil(price * 0.4) && cents <= price;
}
export function rewardPeriod(kind: "gift_rain" | "weekly_draw", now = new Date()) {
  const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  if (kind === "weekly_draw") date.setUTCDate(date.getUTCDate() - ((date.getUTCDay() + 6) % 7));
  return date.toISOString().slice(0, 10);
}
export function relativeTime(date: string) {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 60000));
  return minutes < 60
    ? `${minutes}m ago`
    : minutes < 1440
      ? `${Math.floor(minutes / 60)}h ago`
      : `${Math.floor(minutes / 1440)}d ago`;
}
export function head(title: string, description: string) {
  return {
    meta: [
      { title: `${title} | Muvasy` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} | Muvasy` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}
export function canExtendConfirm(
  o: { status: string; confirm_deadline: string | null; confirm_extensions: number },
  now = Date.now(),
) {
  if (o.status !== "sent" || !o.confirm_deadline || o.confirm_extensions >= 3) return false;
  const left = new Date(o.confirm_deadline).getTime() - now;
  return left > 0 && left <= 12 * 3600 * 1000;
}
