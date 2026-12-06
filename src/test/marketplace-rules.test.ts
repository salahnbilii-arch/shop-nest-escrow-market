import { describe, expect, it } from "vitest";
import { sellerFee, transferTax, validOffer } from "@/lib/marketplace";
describe("Muvasy money rules", () => {
  it("charges sellers a 10% commission", () => expect(sellerFee(9999)).toBe(1000));
  it("rounds wallet transfer tax up to the cent", () => expect(transferTax(1001)).toBe(101));
  it("accepts offers from 40% to 100% only", () => {
    expect(validOffer(10000, 3999)).toBe(false);
    expect(validOffer(10000, 4000)).toBe(true);
    expect(validOffer(10000, 10001)).toBe(false);
  });
});
