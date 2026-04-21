  import { describe, it, expect } from "vitest";
  import { normalizeBucketPart, getCorrelationBucketKey } from "./risk-buckets.js";
  import { PolymarketMarket } from "./types.js";

  describe("normalizeBucketPart", () => {
    it("lowercases and trims", () => {
      expect(normalizeBucketPart("  Bills  ")).toBe("bills");
    });

    it("replaces spaces with hyphens", () => {
      expect(normalizeBucketPart("Bills vs Chiefs")).toBe("bills-vs-chiefs");
    });

    it("strips special characters", () => {
      expect(normalizeBucketPart("Bills vs Chiefs!")).toBe("bills-vs-chiefs");
    });
  });

  describe("getCorrelationBucketKey", () => {
    const base: PolymarketMarket = {
      sport: "nfl",
      eventTitle: "Bills vs Chiefs",
      eventSlug: "bills-vs-chiefs",
      startTime: "2025-01-01T00:00:00Z",
      marketQuestion: "Will the Bills win?",
      marketType: "h2h",
      liquidity: 1000,
      outcome1Name: "Bills",
      outcome2Name: "Chiefs",
    };

    it("produces a h2h bucket with team name", () => {
      const key = getCorrelationBucketKey(base, 1);
      expect(key).toBe("event:bills-vs-chiefs:scope:full:side:bills");
    });

    it("produces a totals bucket", () => {
      const market = { ...base, marketType: "totals" as const };
      const key = getCorrelationBucketKey(market);
      expect(key).toBe("event:bills-vs-chiefs:scope:full:game_total");
    });

    it("uses h1 scope for first half markets", () => {
      const market = { ...base, marketQuestion: "Bills to lead after first half?" };
      const key = getCorrelationBucketKey(market, 1);
      expect(key).toBe("event:bills-vs-chiefs:scope:h1:side:bills");
    });

    it("produces a player_props bucket", () => {
      const market = {
        ...base,
        marketType: "player_props" as const,
        playerName: "Patrick Mahomes",
      };
      const key = getCorrelationBucketKey(market);
      expect(key).toBe("event:bills-vs-chiefs:scope:full:player:patrick-mahomes");
    });
  });