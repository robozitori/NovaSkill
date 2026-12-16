import type { ReactNode } from "react";
import { BarChart3 } from "lucide-react";

type ReportSectionProps = {
  id: string;
  number: string;
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
};

export function ReportSection({
  id,
  number,
  eyebrow,
  title,
  description,
  children,
}: ReportSectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="scroll-mt-6 border-t border-border py-14 sm:py-20"
    >
      <div className="grid gap-8 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-4">
          <div className="mb-5 flex items-center gap-3 text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">
            <span>{number} / 07</span>
            <span className="h-px w-8 bg-border" aria-hidden="true" />
            <span>{eyebrow}</span>
          </div>
          <h2
            id={`${id}-title`}
            className="max-w-md text-3xl leading-[1.08] font-semibold tracking-[-0.035em] text-balance sm:text-4xl"
          >
            {title}
          </h2>
          <p className="mt-4 max-w-sm text-sm leading-6 text-muted-foreground sm:text-base">
            {description}
          </p>
        </div>
        <div className="min-w-0 lg:col-span-8">{children}</div>
      </div>
    </section>
  );
}

export function PlaceholderPanel({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="flex min-h-56 flex-col items-center justify-center rounded-lg border border-dashed border-border-strong bg-surface-subtle px-6 py-10 text-center">
      <span className="mb-4 flex size-10 items-center justify-center rounded-md border border-border bg-card text-muted-foreground">
        <BarChart3 className="size-5" aria-hidden="true" />
      </span>
      <h3 className="text-base font-semibold">{title}</h3>
      <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">{description}</p>
      <span className="mt-5 text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
        Следующий этап
      </span>
    </div>
  );
}

export function DataNote({ children }: { children: ReactNode }) {
  return <p className="text-xs leading-5 text-muted-foreground">{children}</p>;
}
