import { useNavigate, useSearch } from "@tanstack/react-router";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatPercent, getFunnelSteps } from "@/lib/novaskill-calculations";
import { novaskillData } from "@/lib/novaskill-data";
import { DataNote } from "./report-section";

export function FunnelAnalysis() {
  const { funnel: base } = useSearch({ from: "/" });
  const navigate = useNavigate({ from: "/" });
  const steps = getFunnelSteps(base);
  const label = base === "warm" ? "тёплых контактов" : "горячих заявок";

  return (
    <Tabs value={base} onValueChange={(value) => {
      if (value === "warm" || value === "hot") {
        void navigate({ to: ".", search: (previous) => ({ ...previous, funnel: value }), replace: true, resetScroll: false });
      }
    }}>
      <TabsList aria-label="База воронки" className="h-11 w-full sm:w-auto">
        <TabsTrigger value="warm" className="min-h-9 flex-1 px-2 text-xs sm:px-3 sm:text-sm">Тёплые контакты</TabsTrigger>
        <TabsTrigger value="hot" className="min-h-9 flex-1 px-2 text-xs sm:px-3 sm:text-sm">Горячие заявки</TabsTrigger>
      </TabsList>
      <TabsContent value={base} className="mt-4 space-y-4">
        <div className="rounded-lg border border-border bg-card p-5 sm:p-6" aria-live="polite">
          <p className="border-b border-border pb-4 text-sm font-semibold">База: {novaskillData.funnel.baseSize} {label}</p>
          <ol className="mt-5 space-y-6">
            {steps.map((step, index) => (
              <li key={step.label}>
                <div className="flex items-start justify-between gap-4">
                  <h3 className="text-sm font-medium">{step.label}</h3>
                  <strong className="shrink-0 text-xl font-semibold tabular-nums">{step.value}<span className="ml-1 text-xs font-normal text-muted-foreground">из {novaskillData.funnel.baseSize}</span></strong>
                </div>
                <div className="mt-3 h-3 overflow-hidden rounded-sm bg-secondary" aria-hidden="true">
                  <div className={`h-full ${base === "warm" ? "bg-chart-1" : "bg-chart-2"}`} style={{ width: `${step.basePercent}%` }} />
                </div>
                <p className="mt-2 text-xs text-muted-foreground">Расчёт: {formatPercent(step.transitionPercent)}% {index === 0 ? "от исходной базы" : "от предыдущего этапа"}</p>
              </li>
            ))}
          </ol>
        </div>
        <DataNote>Каждая воронка имеет собственную базу из {novaskillData.funnel.baseSize}. Значения не переносятся на месячные объёмы; переходы рассчитаны между соседними этапами.</DataNote>
      </TabsContent>
    </Tabs>
  );
}
