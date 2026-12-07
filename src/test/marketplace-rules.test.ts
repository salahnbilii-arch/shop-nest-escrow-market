import { describe, expect, it } from "vitest";
import { sellerFee, transferTax, validOffer, rewardPeriod, normalizeSellPrice, competitionRanks, typeMoney, offerError } from "@/lib/marketplace";
describe("Muvasy money rules", () => {
  it("rounds the raw sell price 99.98999786376952 to exactly 99.99 at input", () => {
    expect(normalizeSellPrice("99.98999786376952")).toBe("99.99");
    expect(normalizeSellPrice("12.345")).toBe("12.35");
    expect(normalizeSellPrice("")).toBe("");
    expect(normalizeSellPrice("12.")).toBe("12.");
  });
  it("charges sellers a 10% commission", () => expect(sellerFee(9999)).toBe(1000));
  it("shows a $99.99 seller payout of $89.99 after the same rounded fee", () => {
    expect(9999 - sellerFee(9999)).toBe(8999);
  });
  it("rounds wallet transfer tax up to the cent", () => expect(transferTax(1001)).toBe(101));
  it("accepts offers from 40% to 100% only", () => {
    expect(validOffer(10000, 3999)).toBe(false);
    expect(validOffer(10000, 4000)).toBe(true);
    expect(validOffer(10000, 10001)).toBe(false);
  });
  it("gives equal-sales traders the same rank and skips the next rank", () => {
    expect(competitionRanks([1250, 980, 980, 720])).toEqual([1, 2, 2, 4]);
  });
  it("uses the current UTC day for Gift Rain entries", () => {
    expect(rewardPeriod("gift_rain", new Date("2026-12-06T12:40:00Z"))).toBe("2026-12-06");
  });
  it("uses the current UTC week for weekly draw entries", () => {
    expect(rewardPeriod("weekly_draw", new Date("2026-12-06T12:40:00Z"))).toBe("2026-11-30");
  });
});

import { canExtendConfirm } from "@/lib/marketplace";
describe("confirm extension rule", () => {
  const now = Date.parse("2026-12-06T12:00:00Z");
  const at = (h: number) => new Date(now + h * 3600000).toISOString();
  it("allows extending only in the last 12 hours", () => {
    expect(canExtendConfirm({ status: "sent", confirm_deadline: at(11), confirm_extensions: 0 }, now)).toBe(true);
    expect(canExtendConfirm({ status: "sent", confirm_deadline: at(13), confirm_extensions: 0 }, now)).toBe(false);
  });
  it("allows at most 3 extensions", () => {
    expect(canExtendConfirm({ status: "sent", confirm_deadline: at(5), confirm_extensions: 3 }, now)).toBe(false);
  });
});

describe("typed money entry", () => {
  it("rounds the full typed value, keystroke by keystroke", () => {
    expect(typeMoney("99.98999786376952")).toBe("99.99");
    expect(typeMoney("99.99")).toBe("99.99");
    expect(typeMoney("50")).toBe("50");
    expect(typeMoney("12.344")).toBe("12.34");
  });
  it("blocks offers outside 40–100% of the price", () => {
    expect(offerError(3499, "99.99")).toBe("Offer must be between $14.00 and $34.99");
    expect(offerError(3499, "13.99")).not.toBeNull();
    expect(offerError(3499, "14.00")).toBeNull();
    expect(offerError(3499, "34.99")).toBeNull();
  });
});
