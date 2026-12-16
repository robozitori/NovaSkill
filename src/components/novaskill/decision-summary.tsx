import { ArrowDown, Check } from "lucide-react";

import { novaskillData } from "@/lib/novaskill-data";
import {
  calculateHeadcount,
  calculateRequiredManagersPerShift,
  formatMinutes,
  formatPercent,
  getWarmGrowthAugustToJune,
} from "@/lib/novaskill-calculations";

export function DecisionSummary() {
  const managersPerShift = calculateRequiredManagersPerShift();
  const fiveTwoHeadcount = calculateHeadcount(
    managersPerShift,
    novaskillData.staffing.shiftsPerWeekFiveTwo,
  );
  const warmGrowth = getWarmGrowthAugustToJune();
  const medianFirstTouch = formatMinutes(novaskillData.responseSpeed.medianFirstTouchMinutes);

  const metrics = [
    {
      value: String(managersPerShift),
      label: "менеджеров в смене",
      note: "Минимум по полезной нагрузке",
    },
    {
      value: String(fiveTwoHeadcount),
      label: "сотрудников при 5/2",
      note: "Базовый штат без резерва",
    },
    {
      value: `+${formatPercent(warmGrowth)}%`,
      label: "рост тёплых контактов",
      note: "Август к июню, расчёт",
    },
    {
      value: medianFirstTouch,
      label: "медиана первого касания",
      note: "Текущая обработка",
    },
  ];

  return (
    <section id="decision" aria-labelledby="decision-title" className="scroll-mt-6 pt-10 pb-14 sm:pt-16 sm:pb-20">
      <div className="grid items-end gap-10 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-7 lg:pr-8">
          <div className="mb-6 inline-flex items-center gap-2 text-xs font-semibold tracking-[0.14em] text-primary uppercase">
            <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
            Решение за 30 секунд
          </div>
          <h1
            id="decision-title"
            className="max-w-3xl text-[2.55rem] leading-[1.02] font-semibold tracking-[-0.052em] text-balance sm:text-6xl lg:text-[4.35rem]"
          >
            Собственный отдел продаж: переходить поэтапно
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
            Создать собственное ядро для вечернего потока и сохранить гибкий резерв на запуски.
            Рост спроса и скорость обработки поддерживают переход, но не доказывают финансовую выгоду.
          </p>
          <div className="mt-8 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <a
              href="#recommendation"
              className="inline-flex min-h-12 items-center justify-center gap-3 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              Показать рекомендации
              <ArrowDown className="size-4" aria-hidden="true" />
            </a>
            <span className="inline-flex items-center gap-2 text-xs leading-5 text-muted-foreground">
              <Check className="size-4 shrink-0 text-success" aria-hidden="true" />
              Расчёт на исходных данных PDF
            </span>
          </div>
        </div>

        <dl className="grid grid-cols-2 overflow-hidden rounded-lg border border-border bg-card lg:col-span-5">
          {metrics.map((metric) => (
            <div
              key={metric.label}
              className="min-w-0 border-b border-border p-4 nth-last-[-n+2]:border-b-0 even:border-l sm:p-5"
            >
              <dd className="text-[1.65rem] leading-none font-semibold tracking-[-0.045em] whitespace-nowrap tabular-nums sm:text-3xl">
                {metric.value}
              </dd>
              <dt className="mt-3 text-xs leading-4 font-medium text-foreground">{metric.label}</dt>
              <p className="mt-2 text-[0.68rem] leading-4 text-muted-foreground">{metric.note}</p>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
