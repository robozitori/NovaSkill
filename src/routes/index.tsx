import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { DecisionSummary } from "@/components/novaskill/decision-summary";
import {
  DemandSection,
  FunnelSection,
  OperationsSection,
  RecommendationSection,
  StaffingSection,
  TimingSection,
} from "@/components/novaskill/report-sections";
import { novaskillData } from "@/lib/novaskill-data";

const pageTitle = "NovaSkill — решение о собственном отделе продаж";
const pageDescription =
  "Интерактивный аналитический отчёт NovaSkill за июнь–август 2026: поток обращений, воронка и расчёт собственного штата.";

const indexSearchSchema = z.object({
  managers: z
    .number()
    .int()
    .default(novaskillData.staffing.managerSelection.initial)
    .catch(novaskillData.staffing.managerSelection.initial),
});

export const Route = createFileRoute("/")({
  validateSearch: indexSearchSchema,
  head: () => ({
    meta: [
      { title: pageTitle },
      { name: "description", content: pageDescription },
      { property: "og:title", content: pageTitle },
      { property: "og:description", content: pageDescription },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-3 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
          <a
            href="#decision"
            className="w-fit text-xl font-semibold tracking-[-0.045em] text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            aria-label="NovaSkill — к началу отчёта"
          >
            {novaskillData.company}
            <span className="text-success">.</span>
          </a>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span>Аналитический отчёт</span>
            <span className="h-3 w-px bg-border" aria-hidden="true" />
            <span>{novaskillData.reportPeriod}</span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-5 sm:px-8 lg:px-10">
        <DecisionSummary />
        <DemandSection />
        <TimingSection />
        <OperationsSection />
        <FunnelSection />
        <StaffingSection />
        <RecommendationSection />
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-2 px-5 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
          <span>{novaskillData.company} · Задача №1</span>
          <span>Собственный отдел продаж · {novaskillData.reportPeriod}</span>
        </div>
      </footer>
    </div>
  );
}
