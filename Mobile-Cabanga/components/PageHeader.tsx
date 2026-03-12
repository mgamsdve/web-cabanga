import { ReactNode } from "react";

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  aside?: ReactNode;
}

export function PageHeader({ eyebrow, title, subtitle, aside }: PageHeaderProps) {
  return (
    <header className="flex items-start justify-between gap-4">
      <div className="space-y-1">
        {eyebrow ? <p className="text-[0.7rem] font-semibold uppercase tracking-[0.24em] text-muted">{eyebrow}</p> : null}
        <h1 className="font-display text-3xl leading-none text-ink">{title}</h1>
        {subtitle ? <p className="max-w-sm text-sm text-muted">{subtitle}</p> : null}
      </div>
      {aside ? <div className="shrink-0">{aside}</div> : null}
    </header>
  );
}
