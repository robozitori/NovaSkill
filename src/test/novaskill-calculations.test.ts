import { describe, expect, it } from "vitest";

import {
  calculateHeadcount,
  calculateRequiredManagersPerShift,
  getWarmGrowthAugustToJune,
} from "@/lib/novaskill-calculations";
import { novaskillData } from "@/lib/novaskill-data";

describe("NovaSkill staffing model", () => {
  it("rounds the daily requirement up to 7 managers per shift", () => {
    expect(calculateRequiredManagersPerShift()).toBe(7);
  });

  it("requires 9 employees on a 6/1 schedule", () => {
    expect(calculateHeadcount(7, novaskillData.staffing.shiftsPerWeekSixOne)).toBe(9);
  });

  it("requires 10 employees on a 5/2 schedule", () => {
    expect(calculateHeadcount(7, novaskillData.staffing.shiftsPerWeekFiveTwo)).toBe(10);
  });
});

describe("NovaSkill demand calculations", () => {
  it("calculates 91.3% warm-contact growth from June to August before display rounding", () => {
    expect(getWarmGrowthAugustToJune()).toBeCloseTo(91.304347826, 6);
  });
});
