import { getPeriod, novaskillData } from "./novaskill-data";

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

export function formatMinutes(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return `${hours} ч ${remainder} мин`;
}
