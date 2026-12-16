import type { ReactNode } from "react";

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

export function DataNote({ children }: { children: ReactNode }) {
  return <p className="text-xs leading-5 text-muted-foreground">{children}</p>;
}
