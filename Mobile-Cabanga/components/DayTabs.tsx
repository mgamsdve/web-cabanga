interface DayTab {
  label: string;
  meta: string;
  active?: boolean;
  badge?: string;
}

interface DayTabsProps {
  tabs: DayTab[];
  onSelect: (index: number) => void;
}

export function DayTabs({ tabs, onSelect }: DayTabsProps) {
  return (
    <div className="grid grid-cols-5 gap-2">
      {tabs.map((tab, index) => (
        <button
          className={`rounded-[20px] border px-2 py-3 text-center transition ${
            tab.active
              ? "border-accent bg-accentSoft text-accent"
              : "border-line/70 bg-panel text-muted hover:border-accent/40 hover:text-ink"
          }`}
          key={`${tab.label}-${tab.meta}`}
          onClick={() => onSelect(index)}
          type="button"
        >
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em]">{tab.label}</p>
          <p className="mt-1 text-base font-semibold">{tab.meta}</p>
          {tab.badge ? <p className="mt-1 text-[0.68rem] font-medium">{tab.badge}</p> : <span className="block h-[14px]" />}
        </button>
      ))}
    </div>
  );
}
