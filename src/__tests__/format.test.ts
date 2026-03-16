import { formatPrice, formatPercentage, timeAgo } from "../utils/format";

describe("formatPrice", () => {
  it("formats large prices with commas", () => {
    expect(formatPrice(67432.1)).toBe("$67,432.10");
  });
  it("formats small prices with more decimals", () => {
    expect(formatPrice(0.0034)).toBe("$0.0034");
  });
  it("splits price into integer and decimal parts", () => {
    expect(formatPrice(67432.1, { split: true })).toEqual({
      integer: "$67,432",
      decimal: ".10",
    });
  });
});

describe("formatPercentage", () => {
  it("formats positive with + prefix", () => {
    expect(formatPercentage(2.4)).toBe("+2.40%");
  });
  it("formats negative", () => {
    expect(formatPercentage(-1.1)).toBe("-1.10%");
  });
});

describe("timeAgo", () => {
  it("formats minutes ago", () => {
    const twoMinAgo = new Date(Date.now() - 2 * 60 * 1000).toISOString();
    expect(timeAgo(twoMinAgo)).toBe("2m ago");
  });
  it("formats hours ago", () => {
    const threeHrAgo = new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString();
    expect(timeAgo(threeHrAgo)).toBe("3h ago");
  });
});
