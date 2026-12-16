import { getPeriod, novaskillData, type PeriodId } from "./novaskill-data";

export function getDemandMetrics(id: PeriodId) {
  const period = getPeriod(id);
  const index = novaskillData.periods.findIndex((item) => item.id === id);
  const previous = novaskillData.periods[index - 1];
  return {
    ...period,
    hotSharePercent: period.hotPerDay / period.warmPerDay * 100,
    warmGrowth: previous ? calculateGrowthPercent(period.warmPerDay, previous.warmPerDay) : null,
    hotGrowth: previous ? calculateGrowthPercent(period.hotPerDay, previous.hotPerDay) : null,
    previousLabel: previous?.comparisonLabel ?? null,
  };
}

export function getDemandGrowthComparisons() {
  return ([
    ["july", "june"],
    ["august", "july"],
    ["august", "june"],
  ] as const).map(([currentId, previousId]) => {
    const current = getPeriod(currentId);
    const previous = getPeriod(previousId);
    return {
      label: `${current.label} к ${previous.comparisonLabel}`,
      warm: calculateGrowthPercent(current.warmPerDay, previous.warmPerDay),
      hot: calculateGrowthPercent(current.hotPerDay, previous.hotPerDay),
    };
  });
}

export type FunnelBase = "warm" | "hot";

export function getFunnelSteps(base: FunnelBase) {
  const values = novaskillData.funnel[base];
  return novaskillData.funnel.stages.map((label, index) => {
    const value = values[index];
    const previous = index === 0 ? novaskillData.funnel.baseSize : values[index - 1];
    if (value === undefined || previous === undefined || previous <= 0) {
      throw new Error("Invalid funnel stage");
    }
    return {
      label,
      value,
      basePercent: value / novaskillData.funnel.baseSize * 100,
      transitionPercent: value / previous * 100,
    };
  });
}

export function calculateGrowthPercent(current: number, previous: number) {
  if (previous <= 0) {
    throw new Error("Previous value must be greater than zero");
  }

  return (current / previous - 1) * 100;
}

export function calculateRequiredManagersPerShift() {
  const { usefulHoursPerDay, usefulHoursPerShift } = novaskillData.staffing;
  return Math.ceil(usefulHoursPerDay / usefulHoursPerShift);
}

export function calculateHeadcount(managersPerShift: number, shiftsPerEmployeeWeek: number) {
  if (managersPerShift <= 0 || shiftsPerEmployeeWeek <= 0) {
    throw new Error("Staffing inputs must be greater than zero");
  }

  return Math.ceil(
    (managersPerShift * novaskillData.staffing.departmentDaysPerWeek) / shiftsPerEmployeeWeek,
  );
}

export function calculateStaffingScenario(managersPerShift: number) {
  if (!Number.isInteger(managersPerShift) || managersPerShift <= 0) {
    throw new Error("Managers per shift must be a positive integer");
  }

  const {
    usefulHoursPerDay,
    usefulHoursPerShift,
    shiftsPerWeekFiveTwo,
    shiftsPerWeekSixOne,
  } = novaskillData.staffing;
  const shiftCapacityHours = usefulHoursPerShift * managersPerShift;
  const minimumManagers = calculateRequiredManagersPerShift();

  return {
    managersPerShift,
    hoursPerManager: usefulHoursPerDay / managersPerShift,
    shiftCapacityHours,
    balanceHoursPerDay: shiftCapacityHours - usefulHoursPerDay,
    headcountFiveTwo: calculateHeadcount(managersPerShift, shiftsPerWeekFiveTwo),
    headcountSixOne: calculateHeadcount(managersPerShift, shiftsPerWeekSixOne),
    status:
      managersPerShift < minimumManagers
        ? ("deficit" as const)
        : managersPerShift === minimumManagers
          ? ("minimum" as const)
          : ("reserve" as const),
  };
}

export function getWarmGrowthAugustToJune() {
  const june = getPeriod("june");
  const august = getPeriod("august");
  return calculateGrowthPercent(august.warmPerDay, june.warmPerDay);
}

export function formatPercent(value: number, fractionDigits = 1) {
  return new Intl.NumberFormat("ru-RU", {
    maximumFractionDigits: fractionDigits,
    minimumFractionDigits: fractionDigits,
  }).format(value);
}

export function formatHours(hours: number) {
  return new Intl.NumberFormat("ru-RU", {
    maximumFractionDigits: 2,
  }).format(hours);
}

export function formatMinutes(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return `${hours} ч ${remainder} мин`;
}

export function getEveningInterval() {
  const toMinutes = (time: string) => {
    const [hours, minutes] = time.split(":").map(Number);
    if (hours === undefined || minutes === undefined) throw new Error("Invalid time");
    return hours * 60 + minutes;
  };
  const start = toMinutes(novaskillData.timing.eveningStart);
  const end = toMinutes(novaskillData.timing.eveningEnd);
  return { startPercent: start / 1440 * 100, widthPercent: (end - start) / 1440 * 100 };
}
