import { describe, expect, it } from "vitest";
import { sellerFee, transferTax, validOffer, rewardPeriod } from "@/lib/marketplace";
describe("Muvasy money rules", () => {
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
  it("uses the current UTC day for Gift Rain entries", () => {
    expect(rewardPeriod("gift_rain", new Date("2026-12-06T12:40:00Z"))).toBe("2026-12-06");
  });
  it("uses the current UTC week for weekly draw entries", () => {
    expect(rewardPeriod("weekly_draw", new Date("2026-12-06T12:40:00Z"))).toBe("2026-11-30");
  });
});
