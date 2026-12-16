import { describe, expect, it } from "vitest";

import { novaskillSearchSchema } from "@/lib/novaskill-search";

describe("NovaSkill reproducible URL scenarios", () => {
  it("defaults to August, warm contacts and seven managers", () => {
    expect(novaskillSearchSchema.parse({})).toEqual({ period: "august", funnel: "warm", managers: 7 });
  });
  it("restores all three selections together", () => {
    expect(novaskillSearchSchema.parse({ period: "july", funnel: "hot", managers: 8 })).toEqual({ period: "july", funnel: "hot", managers: 8 });
  });
  it.each([[0, 1], [16, 15]] as const)("bounds %i managers to %i", (input, output) => {
    expect(novaskillSearchSchema.parse({ managers: input }).managers).toBe(output);
  });
  it("rejects invalid selections and fractional manager counts", () => {
    expect(novaskillSearchSchema.parse({ period: "may", funnel: "combined", managers: 6.5 })).toEqual({ period: "august", funnel: "warm", managers: 7 });
  });
});