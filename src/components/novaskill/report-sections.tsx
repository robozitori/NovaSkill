import { CalendarDays, Clock3, MoonStar } from "lucide-react";

import { getPeriod, novaskillData } from "@/lib/novaskill-data";
import {
  calculateHeadcount,
  calculateRequiredManagersPerShift,
  formatMinutes,
} from "@/lib/novaskill-calculations";
import { DataNote, PlaceholderPanel, ReportSection } from "./report-section";

function SourceTag({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex rounded-sm bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground">
      {children}
    </span>
  );
}

export function DemandSection() {
  return (
    <ReportSection
      id="demand"
      number="02"
      eyebrow="Динамика"
      title="Рост обращений"
      description="Поток увеличивается и в обычные дни, и в горячем сегменте. Здесь появится исследование по месяцам."
    >
      <div className="grid gap-4 sm:grid-cols-3">
        {novaskillData.periods.map((period) => (
          <div key={period.id} className="rounded-lg border border-border bg-card p-5">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-sm font-semibold">{period.label}</h3>
              <SourceTag>в день</SourceTag>
            </div>
            <dl className="mt-6 space-y-3">
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-xs text-muted-foreground">Тёплые</dt>
                <dd className="text-2xl font-semibold tabular-nums">{period.warmPerDay}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3 border-t border-border pt-3">
                <dt className="text-xs text-muted-foreground">Горячие</dt>
                <dd className="text-lg font-semibold tabular-nums">{period.hotPerDay}</dd>
              </div>
            </dl>
          </div>
        ))}
      </div>
      <div className="mt-4">
        <PlaceholderPanel
          title="Динамика по выбранному периоду"
          description="Два графика с независимыми шкалами, KPI и переключатель июня, июля и августа."
        />
      </div>
    </ReportSection>
  );
}

export function TimingSection() {
  const { timing, peaks } = novaskillData;

  return (
    <ReportSection
      id="timing"
      number="03"
      eyebrow="Расписание"
      title="Вечерняя нагрузка и запуски"
      description="Ключевой вопрос планирования — не только средний поток, но и его концентрация вечером и в дни запуска."
    >
      <div className="rounded-lg border border-border bg-card p-5 sm:p-7">
        <div className="grid gap-6 sm:grid-cols-3">
          <div>
            <MoonStar className="mb-4 size-5 text-primary" aria-hidden="true" />
            <strong className="block text-3xl font-semibold tabular-nums">{timing.eveningContactShare}%</strong>
            <span className="mt-2 block text-xs leading-5 text-muted-foreground">контактов вечером</span>
          </div>
          <div>
            <CalendarDays className="mb-4 size-5 text-primary" aria-hidden="true" />
            <strong className="block text-3xl font-semibold tabular-nums">{timing.departmentDaysPerWeek} дней</strong>
            <span className="mt-2 block text-xs leading-5 text-muted-foreground">обработка каждую неделю</span>
          </div>
          <div>
            <Clock3 className="mb-4 size-5 text-primary" aria-hidden="true" />
            <strong className="block text-3xl font-semibold tabular-nums">{timing.launchPeakDays} дня</strong>
            <span className="mt-2 block text-xs leading-5 text-muted-foreground">обычный пик запуска</span>
          </div>
        </div>
        <div className="mt-8 border-t border-border pt-6">
          <div className="flex items-center justify-between gap-4 text-xs text-muted-foreground">
            <span>Суточная концентрация</span>
            <span className="font-medium text-foreground tabular-nums">
              {timing.eveningStart}–{timing.eveningEnd}
            </span>
          </div>
          <div className="relative mt-4 h-3 rounded-sm bg-secondary" aria-label={`${timing.eveningContactShare}% контактов приходят с ${timing.eveningStart} до ${timing.eveningEnd}`}>
            <span className="absolute top-0 right-[8%] h-3 w-[27%] rounded-sm bg-primary" aria-hidden="true" />
          </div>
          <div className="mt-2 flex justify-between text-[0.68rem] text-muted-foreground tabular-nums">
            <span>00:00</span>
            <span>12:00</span>
            <span>24:00</span>
          </div>
        </div>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        {[
          [peaks.launchAverageWarmPerDay, "контактов в средний день запуска"],
          [peaks.launchMaximumWarmPerDay, "максимум новых контактов"],
          [peaks.maximumHotPerDay, "пик горячих заявок за день"],
        ].map(([value, label]) => (
          <div key={label} className="border-l-2 border-warning bg-card px-4 py-4">
            <strong className="text-2xl font-semibold tabular-nums">{value}</strong>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>
    </ReportSection>
  );
}

export function OperationsSection() {
  const speed = novaskillData.responseSpeed;

  return (
    <ReportSection
      id="operations"
      number="04"
      eyebrow="Качество"
      title="Текущий процесс обработки"
      description="Скорость требует управления, но сама по себе не доказывает нехватку людей у подрядчика."
    >
      <dl className="grid overflow-hidden rounded-lg border border-border bg-card sm:grid-cols-2">
        {[
          [formatMinutes(speed.medianFirstTouchMinutes), "медиана первого касания"],
          [`${speed.responseWithin15MinutesPercent}%`, "получают ответ за 15 минут"],
          [`${speed.responseWithin3WorkingHoursPercent}%`, "получают ответ за 3 рабочих часа"],
          [`${speed.automationFirstPercent}%`, "сначала получают только автоматический ответ"],
        ].map(([value, label], index) => (
          <div key={label} className={`p-5 sm:p-6 ${index % 2 === 1 ? "sm:border-l" : ""} ${index > 1 ? "border-t" : ""} border-border`}>
            <dd className="text-3xl font-semibold tracking-[-0.04em] tabular-nums">{value}</dd>
            <dt className="mt-2 max-w-xs text-xs leading-5 text-muted-foreground">{label}</dt>
          </div>
        ))}
      </dl>
      <div className="mt-4">
        <PlaceholderPanel
          title="Профиль аутсорсинговой команды"
          description="Таблица загрузки, звонков, сообщений и зафиксированной активности без смешения разных метрик."
        />
      </div>
    </ReportSection>
  );
}

export function FunnelSection() {
  return (
    <ReportSection
      id="funnel"
      number="05"
      eyebrow="Конверсия"
      title="Воронка продаж"
      description="Тёплые контакты и горячие заявки — разные базы. Их конверсии можно сравнивать, а объёмы — нельзя смешивать."
    >
      <div className="mb-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-md border border-border bg-card p-4">
          <span className="text-xs text-muted-foreground">База 01</span>
          <p className="mt-1 text-sm font-semibold">100 тёплых контактов</p>
        </div>
        <div className="rounded-md border border-border bg-card p-4">
          <span className="text-xs text-muted-foreground">База 02</span>
          <p className="mt-1 text-sm font-semibold">100 горячих заявок</p>
        </div>
      </div>
      <PlaceholderPanel
        title="Два состояния одной воронки"
        description="Переключатель базы изменит диалог, заказ или внесение денег и полную оплату за 14 дней."
      />
    </ReportSection>
  );
}

export function StaffingSection() {
  const managers = calculateRequiredManagersPerShift();
  const headcount = calculateHeadcount(managers, novaskillData.staffing.shiftsPerWeekFiveTwo);
  const staffing = novaskillData.staffing;

  return (
    <ReportSection
      id="staffing"
      number="06"
      eyebrow="Сценарии"
      title="Калькулятор штата"
      description="Расчёт отделяет минимальное покрытие от резерва. Норматив отпусков, болезней и пиков в исходных данных отсутствует."
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg bg-primary p-6 text-primary-foreground">
          <span className="text-xs text-primary-foreground/70">Минимум в смене</span>
          <strong className="mt-4 block text-5xl font-semibold tabular-nums">{managers}</strong>
          <p className="mt-3 text-xs leading-5 text-primary-foreground/70">менеджеров по текущей полезной нагрузке</p>
        </div>
        <div className="rounded-lg border border-success/30 bg-success-soft p-6 text-success-foreground">
          <span className="text-xs opacity-75">Базовый штат 5/2</span>
          <strong className="mt-4 block text-5xl font-semibold tabular-nums">{headcount}</strong>
          <p className="mt-3 text-xs leading-5 opacity-75">сотрудников без автоматического резерва</p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <SourceTag>{staffing.usefulHoursPerDay} полезных ч/день</SourceTag>
        <SourceTag>{staffing.usefulHoursPerShift} ч/смену</SourceTag>
        <SourceTag>{staffing.departmentDaysPerWeek} дней/неделю</SourceTag>
        <SourceTag>{staffing.shiftsPerWeekSixOne} смен/неделю у сотрудника</SourceTag>
      </div>
      <div className="mt-4">
        <PlaceholderPanel
          title="Сценарий менеджеров в смене"
          description="Слайдер пересчитает нагрузку, мощность, разницу в часах, статус и штат выбранного сценария."
        />
      </div>
    </ReportSection>
  );
}

export function RecommendationSection() {
  const managers = calculateRequiredManagersPerShift();
  const headcount = calculateHeadcount(managers, novaskillData.staffing.shiftsPerWeekFiveTwo);
  const august = getPeriod("august");

  return (
    <section
      id="recommendation"
      aria-labelledby="recommendation-title"
      tabIndex={-1}
      className="scroll-mt-6 border-t border-border py-14 focus:outline-none sm:py-20"
    >
      <div className="rounded-lg bg-primary p-6 text-primary-foreground sm:p-10 lg:p-12">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="text-xs font-semibold tracking-[0.14em] text-primary-foreground/60 uppercase">07 / 07 · Итог</span>
            <h2 id="recommendation-title" className="mt-5 text-3xl leading-[1.08] font-semibold tracking-[-0.04em] text-balance sm:text-5xl">
              Переходить поэтапно, сохраняя гибкость на запусках
            </h2>
            <p className="mt-6 max-w-2xl text-sm leading-7 text-primary-foreground/75 sm:text-base">
              Рекомендуется создать собственное ядро для вечерней обработки: расчётный минимум — {managers} менеджеров в смене и {headcount} сотрудников при графике 5/2. В августе поток составил {august.warmPerDay} тёплых контактов и {august.hotPerDay} горячих заявок в день, а скорость текущего первого касания требует улучшения. Размер резерва нужно определить после появления норм отсутствий и пиковой трудоёмкости; финансовый эффект по исходным данным не оценивается.
            </p>
          </div>
          <ol className="space-y-5 lg:col-span-5">
            {[
              ["01", "Собственное ядро", "Организовать управление вечерним покрытием и качеством первого касания."],
              ["02", "Базовое расписание", `Использовать расчёт ${managers} менеджеров в смене и ${headcount} сотрудников при 5/2.`],
              ["03", "Гибкий резерв", "Сохранить резервный механизм на дни запуска, не назначая норматив без данных."],
            ].map(([number, title, text]) => (
              <li key={number} className="grid grid-cols-[auto_1fr] gap-4 border-t border-primary-foreground/15 pt-5">
                <span className="text-xs text-primary-foreground/50 tabular-nums">{number}</span>
                <div>
                  <h3 className="text-sm font-semibold">{title}</h3>
                  <p className="mt-2 text-xs leading-5 text-primary-foreground/65">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <DataNote>
        Источники: {novaskillData.sources.join(", ").toLowerCase()}. Период наблюдения — {novaskillData.observationPeriod}. Все исходные значения вымышлены для тестового задания.
      </DataNote>
    </section>
  );
}
