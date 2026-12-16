import { describe, expect, it } from "vitest";

import {
  getDemandMetrics,
  getDemandGrowthComparisons,
  getFunnelSteps,
  calculateHeadcount,
  calculateRequiredManagersPerShift,
  calculateStaffingScenario,
  getWarmGrowthAugustToJune,
  getEveningInterval,
  formatHours,
  formatMinutes,
  formatPercent,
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

  it("calculates the 6-manager deficit scenario", () => {
    const scenario = calculateStaffingScenario(6);

    expect(scenario.hoursPerManager).toBe(8);
    expect(scenario.shiftCapacityHours).toBe(42);
    expect(scenario.balanceHoursPerDay).toBe(-6);
    expect(scenario.headcountFiveTwo).toBe(9);
    expect(scenario.headcountSixOne).toBe(7);
    expect(scenario.status).toBe("deficit");
  });

  it("calculates the 7-manager minimum-balance scenario", () => {
    const scenario = calculateStaffingScenario(7);

    expect(scenario.hoursPerManager).toBeCloseTo(6.857142857, 6);
    expect(scenario.shiftCapacityHours).toBe(49);
    expect(scenario.balanceHoursPerDay).toBe(1);
    expect(scenario.headcountFiveTwo).toBe(10);
    expect(scenario.headcountSixOne).toBe(9);
    expect(scenario.status).toBe("minimum");
  });

  it("calculates the 8-manager productivity-reserve scenario", () => {
    const scenario = calculateStaffingScenario(8);

    expect(scenario.hoursPerManager).toBe(6);
    expect(scenario.shiftCapacityHours).toBe(56);
    expect(scenario.balanceHoursPerDay).toBe(8);
    expect(scenario.headcountFiveTwo).toBe(12);
    expect(scenario.headcountSixOne).toBe(10);
    expect(scenario.status).toBe("reserve");
  });
});

describe("NovaSkill demand calculations", () => {
  it("calculates 91.3% warm-contact growth from June to August before display rounding", () => {
    expect(getWarmGrowthAugustToJune()).toBeCloseTo(91.304347826, 6);
  });
});

describe("NovaSkill monthly metrics", () => {
  it.each([
    ["june", 92, 9], ["july", 127, 14], ["august", 176, 18],
  ] as const)("keeps %s categories separate", (id, warm, hot) => {
    const metrics = getDemandMetrics(id);
    expect(metrics.warmPerDay).toBe(warm);
    expect(metrics.hotPerDay).toBe(hot);
  });

  it("does not invent June growth without May data", () => {
    expect(getDemandMetrics("june").warmGrowth).toBeNull();
    expect(getDemandMetrics("june").hotGrowth).toBeNull();
  });

  it.each([
    [0, 38.0434782609, 55.5555555556],
    [1, 38.5826771654, 28.5714285714],
    [2, 91.3043478261, 100],
  ] as const)("calculates comparison %i independently for each category", (index, warm, hot) => {
    const comparison = getDemandGrowthComparisons()[index];
    expect(comparison?.warm).toBeCloseTo(warm, 6);
    expect(comparison?.hot).toBeCloseTo(hot, 6);
  });
});

describe("NovaSkill separate funnel bases", () => {
  it.each([
    ["warm", [64, 18, 7], [64, 28.125, 38.8888888889]],
    ["hot", [82, 61, 43], [82, 74.3902439024, 70.4918032787]],
  ] as const)("uses a base of 100 and adjacent transitions for %s", (base, values, transitions) => {
    expect(novaskillData.funnel.baseSize).toBe(100);
    const steps = getFunnelSteps(base);
    expect(steps.map((step) => step.value)).toEqual(values);
    steps.forEach((step, index) => {
      const expected = transitions[index];
      if (expected === undefined) throw new Error("Missing expected transition");
      expect(step.transitionPercent).toBeCloseTo(expected, 6);
      const expectedValue = values[index];
      if (expectedValue === undefined) throw new Error("Missing expected value");
      expect(step.basePercent).toBeCloseTo(expectedValue, 6);
    });
  });
});

describe("NovaSkill processing metrics retain distinct meanings", () => {
  it.each([
    ["contractorHeadcount", 12],
    ["averageManagersPerShift", 9.2],
    ["callAttemptsPerManagerDay", 96],
    ["messagesPerManagerDay", 118],
    ["phoneMinutesPerManagerDay", 128],
  ] as const)("preserves the source metric %s", (key, value) => {
    expect(novaskillData.outsourcing[key]).toBe(value);
  });
  it("keeps the two response thresholds separate", () => {
    expect(novaskillData.responseSpeed.responseWithin15MinutesPercent).toBe(6);
    expect(novaskillData.responseSpeed.responseWithin3WorkingHoursPercent).toBe(34);
  });
  it("does not equate recorded activity with useful shift hours", () => {
    expect(novaskillData.outsourcing.recordedActivityHoursPerManagerDay).toBe(6.2);
    expect(novaskillData.staffing.usefulHoursPerShift).toBe(7);
  });
  it("preserves the median first touch and automation share", () => {
    expect(novaskillData.responseSpeed.medianFirstTouchMinutes).toBe(520);
    expect(novaskillData.responseSpeed.automationFirstPercent).toBe(65);
  });
});

describe("NovaSkill final audit rules", () => {
  it.each([["june", 9.7826086957], ["july", 11.0236220472], ["august", 10.2272727273]] as const)("calculates %s hot-to-warm ratio without summing bases", (id, value) => {
    expect(getDemandMetrics(id).hotSharePercent).toBeCloseTo(value, 6);
  });
  it("places the 18:30–22:30 interval on a 24-hour scale", () => {
    expect(novaskillData.timing.eveningContactShare).toBe(64);
    expect(novaskillData.timing.eveningStart).toBe("18:30");
    expect(novaskillData.timing.eveningEnd).toBe("22:30");
    expect(getEveningInterval().startPercent).toBeCloseTo(77.0833333333, 6);
    expect(getEveningInterval().widthPercent).toBeCloseTo(16.6666666667, 6);
  });
  it("preserves launch peaks and the seven-day operation", () => {
    expect(novaskillData.peaks.launchAverageWarmPerDay).toBe(420);
    expect(novaskillData.peaks.launchMaximumWarmPerDay).toBe(690);
    expect(novaskillData.peaks.maximumHotPerDay).toBe(86);
    expect(novaskillData.timing.departmentDaysPerWeek).toBe(7);
    expect(novaskillData.timing.launchPeakDays).toBe(2);
  });
  it("formats source median and calculated values at prescribed precision", () => {
    expect(formatMinutes(520)).toBe("8 ч 40 мин");
    expect(formatPercent(getWarmGrowthAugustToJune())).toBe("91,3");
    expect(formatHours(calculateStaffingScenario(7).hoursPerManager)).toBe("6,86");
  });
  it.each(Array.from({ length: 15 }, (_, index) => index + 1))("calculates the entire slider range at %i managers before rounding", (managers) => {
    const scenario = calculateStaffingScenario(managers);
    expect(scenario.hoursPerManager).toBe(48 / managers);
    expect(scenario.shiftCapacityHours).toBe(7 * managers);
    expect(scenario.balanceHoursPerDay).toBe(7 * managers - 48);
    expect(scenario.headcountFiveTwo).toBe(Math.ceil(7 * managers / 5));
    expect(scenario.headcountSixOne).toBe(Math.ceil(7 * managers / 6));
    expect(scenario.status).toBe(managers < 7 ? "deficit" : managers === 7 ? "minimum" : "reserve");
  });
});
