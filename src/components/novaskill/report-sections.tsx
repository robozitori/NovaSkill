import { CalendarDays, Clock3, MoonStar } from "lucide-react";

import { getPeriod, novaskillData } from "@/lib/novaskill-data";
import {
  calculateHeadcount,
  calculateRequiredManagersPerShift,
  formatMinutes,
  formatPercent,
  getDemandGrowthComparisons,
  getEveningInterval,
  getWarmGrowthAugustToJune,
} from "@/lib/novaskill-calculations";
import { DataNote, ReportSection } from "./report-section";

import { DemandAnalysis } from "./demand-analysis";
import { FunnelAnalysis } from "./funnel-analysis";
import { StaffingCalculator } from "./staffing-calculator";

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
      description="Поток увеличивается и в обычные дни, и в горячем сегменте. Динамика за июнь, июль и август."
    >
      <DemandAnalysis />
    </ReportSection>
  );
}

export function TimingSection() {
  const { timing, peaks } = novaskillData;
  const interval = getEveningInterval();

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
            <span className="absolute top-0 h-3 rounded-sm bg-primary" style={{ left: `${interval.startPercent}%`, width: `${interval.widthPercent}%` }} aria-hidden="true" />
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
      <div className="mb-4 overflow-hidden rounded-lg border border-border bg-card">
        <table className="w-full text-left text-sm">
          <caption className="border-b border-border px-5 py-4 text-left font-semibold">Аутсорсинговая команда</caption>
          <tbody>
            {[
              ["Менеджеров у подрядчика", novaskillData.outsourcing.contractorHeadcount],
              ["В среднем менеджеров в смене", novaskillData.outsourcing.averageManagersPerShift.toLocaleString("ru-RU")],
              ["Попыток звонка на менеджера в день", novaskillData.outsourcing.callAttemptsPerManagerDay],
              ["Сообщений на менеджера в день", novaskillData.outsourcing.messagesPerManagerDay],
              ["Телефонное время, включая дозвон, на менеджера в день", `${novaskillData.outsourcing.phoneMinutesPerManagerDay} мин`],
              ["Зафиксированная активность на менеджера в день", `${novaskillData.outsourcing.recordedActivityHoursPerManagerDay.toLocaleString("ru-RU")} ч`],
            ].map(([label, value]) => (
              <tr key={label} className="border-t border-border first:border-t-0">
                <th scope="row" className="px-5 py-4 font-normal text-muted-foreground">{label}</th>
                <td className="px-5 py-4 text-right font-semibold whitespace-nowrap tabular-nums">{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mb-4 border-l-2 border-warning px-4 py-2">
        <h3 className="text-sm font-semibold text-warning-foreground">Скорость обработки требует внимания</h3>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">Медиана первого касания и доля быстрых ответов указывают на необходимость улучшить процесс, но не доказывают нехватку людей.</p>
      </div>
      <dl className="grid overflow-hidden rounded-lg border border-warning/50 bg-card sm:grid-cols-2">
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
      <div className="mt-4 space-y-2">
        <DataNote>Показатели ответа за 15 минут и за 3 рабочих часа не суммируются: их пересечение не уточнено.</DataNote>
        <DataNote>Зафиксированная активность не равнозначна полезным часам смены. Автоматический ответ не означает касание менеджера.</DataNote>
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
      <FunnelAnalysis />
    </ReportSection>
  );
}

export function StaffingSection() {
  const staffing = novaskillData.staffing;

  return (
    <ReportSection
      id="staffing"
      number="06"
      eyebrow="Сценарии"
      title="Калькулятор штата"
      description="Расчёт отделяет минимальное покрытие от резерва. Норматив отпусков, болезней и пиков в исходных данных отсутствует."
    >
      <div className="mb-4 flex flex-wrap gap-2">
        <SourceTag>{staffing.usefulHoursPerDay} полезных ч/день</SourceTag>
        <SourceTag>{staffing.usefulHoursPerShift} ч/смену</SourceTag>
        <SourceTag>Отдел: {staffing.departmentDaysPerWeek} дней/неделю</SourceTag>
        <SourceTag>5/2: {staffing.shiftsPerWeekFiveTwo} смен/неделю</SourceTag>
        <SourceTag>6/1: {staffing.shiftsPerWeekSixOne} смен/неделю</SourceTag>
      </div>
      <StaffingCalculator />
    </ReportSection>
  );
}

export function RecommendationSection() {
  const managers = calculateRequiredManagersPerShift();
  const headcount = calculateHeadcount(managers, novaskillData.staffing.shiftsPerWeekFiveTwo);
  const august = getPeriod("august");
  const hotGrowthSinceJune = getDemandGrowthComparisons()[2]?.hot ?? 0;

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
            <h2 id="recommendation-title" tabIndex={-1} className="mt-5 text-3xl leading-[1.08] font-semibold tracking-[-0.04em] text-balance focus:outline-none sm:text-5xl">
              Переходить поэтапно, сохраняя гибкость на запусках
            </h2>
            <p className="mt-6 max-w-2xl text-sm leading-7 text-primary-foreground/75 sm:text-base">
              Рекомендуется создать собственное ядро для вечерней обработки и сохранить гибкий резерв на запуски. Расчётный минимум — {managers} менеджеров в смене и {headcount} базовых сотрудников при графике 5/2, без резерва на отпуска, больничные и пики. Размер резерва нужно определить после появления норм отсутствий и пиковой трудоёмкости; финансовый эффект по исходным данным не оценивается.
            </p>
            <div className="mt-6 space-y-3 border-t border-primary-foreground/15 pt-5 text-xs leading-6 text-primary-foreground/75">
              <p><strong className="text-primary-foreground">Факты.</strong> В августе — {august.warmPerDay} тёплых контактов и {august.hotPerDay} горячих заявок в день. {novaskillData.timing.eveningContactShare}% контактов приходят с {novaskillData.timing.eveningStart} до {novaskillData.timing.eveningEnd}; медиана первого касания — {formatMinutes(novaskillData.responseSpeed.medianFirstTouchMinutes)}. На {novaskillData.responseSpeed.automationFirstPercent}% входящих сообщений сначала отвечает только автоматика.</p>
              <p><strong className="text-primary-foreground">Расчёт.</strong> Август к июню: тёплые контакты +{formatPercent(getWarmGrowthAugustToJune())}%, горячие заявки +{formatPercent(hotGrowthSinceJune)}%. Минимальное покрытие — {managers} менеджеров в смене; базовая потребность при 5/2 — {headcount} сотрудников.</p>
              <p><strong className="text-primary-foreground">Рекомендация.</strong> Проверять скорость первого касания, подключение человека после автоматики и фактическую нагрузку перед расширением собственного отдела.</p>
            </div>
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
