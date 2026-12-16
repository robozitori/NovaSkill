import { useNavigate, useSearch } from "@tanstack/react-router";
import { CartesianGrid, LabelList, Line, LineChart, ReferenceLine, XAxis, YAxis } from "recharts";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { formatPercent, getDemandGrowthComparisons, getDemandMetrics } from "@/lib/novaskill-calculations";
import { novaskillData } from "@/lib/novaskill-data";
import { DataNote } from "./report-section";

const chartConfig = {
  warmPerDay: { label: "Тёплые контакты", color: "var(--chart-1)" },
  hotPerDay: { label: "Горячие заявки", color: "var(--chart-2)" },
};

export function DemandAnalysis() {
  const { period: periodId } = useSearch({ from: "/" });
  const navigate = useNavigate({ from: "/" });
  const period = getDemandMetrics(periodId);

  return (
    <Tabs value={periodId} onValueChange={(value) => {
      if (value === "june" || value === "july" || value === "august") {
        void navigate({ to: ".", search: (previous) => ({ ...previous, period: value }), replace: true, resetScroll: false });
      }
    }}>
      <TabsList aria-label="Месяц обращений" className="h-11 w-full sm:w-auto">
        {novaskillData.periods.map((item) => (
          <TabsTrigger key={item.id} value={item.id} className="min-h-9 flex-1">{item.label}</TabsTrigger>
        ))}
      </TabsList>
      <TabsContent value={periodId} className="mt-4 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2" aria-live="polite">
          {[
            { label: "Тёплые контакты", value: period.warmPerDay, growth: period.warmGrowth, color: "border-chart-1" },
            { label: "Горячие заявки", value: period.hotPerDay, growth: period.hotGrowth, color: "border-chart-2" },
          ].map((item) => (
            <div key={item.label} className={`rounded-lg border border-border border-t-2 ${item.color} bg-card p-5`}>
              <h3 className="text-sm font-semibold">{item.label}</h3>
              <p className="mt-4 text-3xl font-semibold tabular-nums">{item.value} <span className="text-xs font-normal text-muted-foreground">в день · {period.label}</span></p>
              <p className="mt-3 text-xs text-muted-foreground">Расчёт: {item.growth === null ? "— нет данных за май" : `+${formatPercent(item.growth)}% к ${period.previousLabel?.toLowerCase()}`}</p>
            </div>
          ))}
        </div>
        <p className="text-xs leading-5 text-muted-foreground" aria-live="polite">Расчёт: горячих заявок к тёплым контактам — {formatPercent(period.hotSharePercent)}% · {period.label}. Это соотношение категорий, не доля в суммарном потоке.</p>
        {([{ key: "warmPerDay", label: "Тёплые контакты", color: "bg-chart-1", fill: "fill-chart-1", maximum: 200 }, { key: "hotPerDay", label: "Горячие заявки", color: "bg-chart-2", fill: "fill-chart-2", maximum: 20 }] as const).map((series) => (
        <div key={series.key} className="rounded-lg border border-border bg-card p-4 sm:p-5">
          <div className="mb-4 flex flex-wrap gap-x-5 gap-y-2 text-xs">
            <span className="flex items-center gap-2"><span className={`h-0.5 w-5 ${series.color}`} aria-hidden="true" />{series.label}</span>
            <span className="text-muted-foreground">в день</span>
          </div>
          <ChartContainer config={chartConfig} className="h-52 w-full aspect-auto" aria-label={`${series.label}, выбран ${period.label.toLowerCase()}`}>
            <LineChart data={[...novaskillData.periods]} margin={{ top: 22, right: 22, bottom: 12, left: 0 }} accessibilityLayer>
              <CartesianGrid vertical={false} stroke="var(--border)" />
              <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={12} />
              <YAxis width={32} tickLine={false} axisLine={false} domain={[0, series.maximum]} />
              <ReferenceLine x={period.label} stroke="var(--border-strong)" strokeDasharray="4 4" />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Line type="linear" dataKey={series.key} stroke={`var(--color-${series.key})`} strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} isAnimationActive={false}>
                <LabelList dataKey={series.key} position="top" className={series.fill} />
              </Line>
            </LineChart>
          </ChartContainer>
        </div>
        ))}
        <div className="overflow-hidden rounded-lg border border-border bg-card">
          <table className="w-full text-left text-xs sm:text-sm">
            <caption className="border-b border-border px-4 py-3 text-left font-semibold">Темпы роста · расчёт</caption>
            <thead className="text-muted-foreground"><tr><th className="p-3 font-normal sm:p-4">Период</th><th className="p-3 font-normal sm:p-4">Тёплые</th><th className="p-3 font-normal sm:p-4">Горячие</th></tr></thead>
            <tbody>{getDemandGrowthComparisons().map((item) => (
              <tr key={item.label} className="border-t border-border"><th scope="row" className="p-3 font-medium sm:p-4">{item.label}</th><td className="p-3 tabular-nums sm:p-4">+{formatPercent(item.warm)}%</td><td className="p-3 tabular-nums sm:p-4">+{formatPercent(item.hot)}%</td></tr>
            ))}</tbody>
          </table>
        </div>
        <DataNote>Тёплые контакты и горячие заявки — разные категории; их объёмы не суммируются.</DataNote>
      </TabsContent>
    </Tabs>
  );
}
