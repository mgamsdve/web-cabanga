interface EmptyStateProps {
  icon: string;
  title: string;
  description?: string;
}

export function EmptyState({ icon, title, description }: EmptyStateProps) {
  return (
    <div className="rounded-[28px] border border-dashed border-line bg-panelAlt/45 px-6 py-10 text-center shadow-card">
      <p className="text-3xl">{icon}</p>
      <h3 className="mt-3 text-lg font-semibold text-ink">{title}</h3>
      {description ? <p className="mt-2 text-sm text-muted">{description}</p> : null}
    </div>
  );
}
