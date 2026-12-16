export const novaskillData = {
  company: "NovaSkill",
  reportPeriod: "Июнь–август 2026",
  observationPeriod: "июнь–август 2026 года",
  sources: ["Условные CRM", "Телефония", "Платформа курса"],
  periods: [
    { id: "june", label: "Июнь", comparisonLabel: "июню", warmPerDay: 92, hotPerDay: 9 },
    { id: "july", label: "Июль", comparisonLabel: "июлю", warmPerDay: 127, hotPerDay: 14 },
    { id: "august", label: "Август", comparisonLabel: "августу", warmPerDay: 176, hotPerDay: 18 },
  ],
  peaks: {
    launchAverageWarmPerDay: 420,
    launchMaximumWarmPerDay: 690,
    maximumHotPerDay: 86,
    augustWarmPerHot: 9.8,
  },
  timing: {
    eveningContactShare: 64,
    eveningStart: "18:30",
    eveningEnd: "22:30",
    departmentDaysPerWeek: 7,
    launchPeakDays: 2,
  },
  outsourcing: {
    contractorHeadcount: 12,
    averageManagersPerShift: 9.2,
    callAttemptsPerManagerDay: 96,
    messagesPerManagerDay: 118,
    phoneMinutesPerManagerDay: 128,
    recordedActivityHoursPerManagerDay: 6.2,
  },
  responseSpeed: {
    medianFirstTouchMinutes: 520,
    responseWithin15MinutesPercent: 6,
    responseWithin3WorkingHoursPercent: 34,
    automationFirstPercent: 65,
  },
  funnel: {
    baseSize: 100,
    stages: [
      "Начали диалог",
      "Оформили заказ или внесли депозит",
      "Полностью оплатили за 14 дней",
    ],
    warm: [64, 18, 7],
    hot: [82, 61, 43],
  },
  staffing: {
    usefulHoursPerDay: 48,
    usefulHoursPerShift: 7,
    departmentDaysPerWeek: 7,
    shiftsPerWeekSixOne: 6,
    shiftsPerWeekFiveTwo: 5,
    managerSelection: {
      min: 1,
      max: 15,
      initial: 7,
      scenarios: [6, 7, 8, 9],
    },
  },
} as const;

export type PeriodId = (typeof novaskillData.periods)[number]["id"];

export function getPeriod(id: PeriodId) {
  const period = novaskillData.periods.find((item) => item.id === id);

  if (!period) {
    throw new Error(`Unknown NovaSkill period: ${id}`);
  }

  return period;
}
