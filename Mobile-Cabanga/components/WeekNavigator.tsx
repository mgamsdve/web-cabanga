import { ChevronLeftIcon, ChevronRightIcon } from "@/utils/icons";

interface WeekNavigatorProps {
  weekLabel: string;
  isCurrentWeek: boolean;
  onPrevWeek: () => void;
  onNextWeek: () => void;
  onGoToToday: () => void;
}

export function WeekNavigator({
  weekLabel,
  isCurrentWeek,
  onPrevWeek,
  onNextWeek,
  onGoToToday,
}: WeekNavigatorProps) {
  return (
    <div className="flex items-center gap-2 rounded-[22px] border border-line/70 bg-panel px-3 py-3 shadow-card">
      <button
        className="rounded-full border border-line/70 p-2 text-ink transition hover:border-accent hover:text-accent"
        onClick={onPrevWeek}
        type="button"
      >
        <ChevronLeftIcon size={18} />
      </button>
      <button className="flex-1 text-center" onClick={onGoToToday} type="button">
        <p className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-muted">Semaine</p>
        <p className={`text-sm font-semibold ${isCurrentWeek ? "text-accent" : "text-ink"}`}>{weekLabel}</p>
      </button>
      <button
        className="rounded-full border border-line/70 p-2 text-ink transition hover:border-accent hover:text-accent"
        onClick={onNextWeek}
        type="button"
      >
        <ChevronRightIcon size={18} />
      </button>
    </div>
  );
}
