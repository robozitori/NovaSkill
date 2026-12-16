import { useNavigate, useSearch } from "@tanstack/react-router";
import { CircleCheck, Minus, Plus, ShieldCheck, TriangleAlert } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { calculateStaffingScenario, formatHours } from "@/lib/novaskill-calculations";
import { novaskillData } from "@/lib/novaskill-data";

const statusPresentation = {
  deficit: {
    title: "Дефицит",
    icon: TriangleAlert,
    className: "border-danger/30 bg-card text-danger",
  },
  minimum: {
    title: "Минимальный баланс",
    icon: CircleCheck,
    className: "border-warning/50 bg-card text-warning-foreground",
  },
  reserve: {
    title: "Резерв производительности",
    icon: ShieldCheck,
    className: "border-success/30 bg-success-soft text-success-foreground",
  },
} as const;

export function StaffingCalculator() {
  const search = useSearch({ from: "/" });
  const navigate = useNavigate({ from: "/" });
  const { managerSelection, usefulHoursPerDay, usefulHoursPerShift } = novaskillData.staffing;
  const managers = Math.min(managerSelection.max, Math.max(managerSelection.min, search.managers));
  const scenario = calculateStaffingScenario(managers);
  const status = statusPresentation[scenario.status];
  const StatusIcon = status.icon;

  const setManagers = (value: number) => {
    const nextValue = Math.min(
      managerSelection.max,
      Math.max(managerSelection.min, Math.round(value)),
    );

    void navigate({
      to: ".",
      search: (previous) => ({ ...previous, managers: nextValue }),
      replace: true,
      resetScroll: false,
    });
  };

  const balancePrefix =
    scenario.balanceHoursPerDay > 0 ? "+" : scenario.balanceHoursPerDay < 0 ? "−" : "";
  const balanceLabel =
    scenario.balanceHoursPerDay < 0
      ? "Дефицит полезных часов"
      : scenario.balanceHoursPerDay > 0
        ? "Избыток полезных часов"
        : "Баланс полезных часов";
  const statusDescription =
    scenario.status === "deficit"
      ? `Не хватает ${formatHours(Math.abs(scenario.balanceHoursPerDay))} полезных часов в день до необходимых ${usefulHoursPerDay}.`
      : scenario.status === "minimum"
        ? `Минимальное целое покрытие: ${formatHours(scenario.shiftCapacityHours)} ч при необходимых ${usefulHoursPerDay} ч. Дополнительный резерв сотрудников не рассчитан.`
        : `Производительность выше необходимой на ${formatHours(scenario.balanceHoursPerDay)} ч в день. Это не резерв сотрудников на отсутствия и пики.`;

  const metrics = [
    {
      label: "Нагрузка на одного менеджера",
      value: formatHours(scenario.hoursPerManager),
      unit: "ч/день",
    },
    {
      label: "Суточная производительность смены",
      value: formatHours(scenario.shiftCapacityHours),
      unit: "ч/день",
    },
    {
      label: balanceLabel,
      value: `${balancePrefix}${formatHours(Math.abs(scenario.balanceHoursPerDay))}`,
      unit: "ч/день",
    },
  ];

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-lg border border-border bg-card">
        <div className="p-5 sm:p-7">
          <div className="flex items-end justify-between gap-5">
            <div className="min-w-0">
              <h3 className="text-sm font-semibold">Менеджеры в смене</h3>
              <p className="mt-2 text-xs leading-5 text-muted-foreground">
                Выберите от {managerSelection.min} до {managerSelection.max} менеджеров
              </p>
            </div>
            <output
              aria-label="Выбранное количество менеджеров"
              aria-live="polite"
              className="shrink-0 text-5xl leading-none font-semibold tracking-[-0.04em] tabular-nums"
            >
              {managers}
            </output>
          </div>

          <div className="mt-7 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 sm:gap-5">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="size-11"
              aria-label="Уменьшить количество менеджеров"
              disabled={managers <= managerSelection.min}
              onClick={() => setManagers(managers - 1)}
            >
              <Minus aria-hidden="true" />
            </Button>
            <Slider
              min={managerSelection.min}
              max={managerSelection.max}
              step={1}
              value={[managers]}
              onValueChange={(values) => {
                const value = values[0];
                if (value !== undefined) setManagers(value);
              }}
              thumbProps={{ "aria-label": "Количество менеджеров в смене" }}
              className="min-h-11 w-full"
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="size-11"
              aria-label="Увеличить количество менеджеров"
              disabled={managers >= managerSelection.max}
              onClick={() => setManagers(managers + 1)}
            >
              <Plus aria-hidden="true" />
            </Button>
          </div>
          <div className="mt-1 flex justify-between px-14 text-xs text-muted-foreground tabular-nums sm:px-16">
            <span>{managerSelection.min}</span>
            <span>{managerSelection.max}</span>
          </div>
        </div>

        <div className="border-t border-border p-5 sm:p-7">
          <p className="text-xs font-medium text-muted-foreground">Быстрые сценарии</p>
          <div className="mt-3 grid grid-cols-4 gap-2" role="group" aria-label="Быстрые сценарии">
            {managerSelection.scenarios.map((value) => (
              <Button
                key={value}
                type="button"
                variant={managers === value ? "default" : "outline"}
                className="min-h-11 min-w-0 px-2 tabular-nums"
                aria-pressed={managers === value}
                onClick={() => setManagers(value)}
              >
                {value}
                <span className="sr-only"> менеджеров</span>
              </Button>
            ))}
          </div>
        </div>
      </div>

      <div
        className={`rounded-lg border p-5 sm:p-6 ${status.className}`}
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        <div className="flex items-start gap-3">
          <StatusIcon className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <div>
            <h3 className="text-sm font-semibold">{status.title}</h3>
            <p className="mt-2 text-xs leading-5 opacity-80">{statusDescription}</p>
          </div>
        </div>
      </div>

      <dl className="grid overflow-hidden rounded-lg border border-border bg-card sm:grid-cols-3">
        {metrics.map((metric, index) => (
          <div
            key={metric.label}
            className={`min-w-0 p-5 ${index > 0 ? "border-t border-border sm:border-t-0 sm:border-l" : ""}`}
          >
            <dt className="min-h-10 text-xs leading-5 text-muted-foreground">{metric.label}</dt>
            <dd className="mt-3 text-3xl font-semibold tracking-[-0.04em] tabular-nums">
              {metric.value}
              <span className="ml-2 text-xs font-normal tracking-normal text-muted-foreground">
                {metric.unit}
              </span>
            </dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg bg-primary p-6 text-primary-foreground">
          <span className="text-xs text-primary-foreground/70">Базовый штат 5/2</span>
          <strong className="mt-4 block text-5xl font-semibold tabular-nums">
            {scenario.headcountFiveTwo}
          </strong>
          <p className="mt-3 text-xs leading-5 text-primary-foreground/70">
            сотрудников · {novaskillData.staffing.shiftsPerWeekFiveTwo} смен в неделю у каждого
          </p>
        </div>
        <div className="rounded-lg border border-success/30 bg-success-soft p-6 text-success-foreground">
          <span className="text-xs opacity-75">Базовый штат 6/1</span>
          <strong className="mt-4 block text-5xl font-semibold tabular-nums">
            {scenario.headcountSixOne}
          </strong>
          <p className="mt-3 text-xs leading-5 opacity-75">
            сотрудников · {novaskillData.staffing.shiftsPerWeekSixOne} смен в неделю у каждого
          </p>
        </div>
      </div>

      <div className="border-l-2 border-warning px-4 py-2">
        <p className="text-xs leading-5 text-muted-foreground">
          Расчёт показывает базовую потребность в штате при заданной нагрузке. Дополнительный резерв
          на отпуска, больничные и пиковые запуски требует отдельного норматива. В исходных данных
          такого норматива нет, поэтому он не закладывается автоматически.
        </p>
      </div>
    </div>
  );
}
