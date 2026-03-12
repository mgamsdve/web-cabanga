import { HolidayPeriod } from "@/api/cabangaApi";
import { daysUntil, formatShortDate } from "@/utils/dateUtils";

interface HolidayCardProps {
  holiday: HolidayPeriod;
  showCountdown?: boolean;
}

function getHolidayEmoji(name: string) {
  const value = name.toLowerCase();
  if (value.includes("pâques")) return "🐣";
  if (value.includes("été") || value.includes("grandes")) return "☀️";
  if (value.includes("noël")) return "🎄";
  if (value.includes("printemps")) return "🌸";
  if (value.includes("carnaval")) return "🎭";
  return "📅";
}

export function HolidayCard({ holiday, showCountdown = false }: HolidayCardProps) {
  const countdown = daysUntil(holiday.startDate);

  return (
    <div className="rounded-[26px] border border-line/70 bg-panel px-5 py-5 shadow-card">
      <p className="text-sm font-semibold text-ink">
        {getHolidayEmoji(holiday.name)} {holiday.name}
      </p>
      <p className="mt-2 text-sm text-muted">
        {formatShortDate(holiday.startDate)} - {formatShortDate(holiday.endDate)}
      </p>
      {showCountdown && countdown >= 0 ? (
        <p className="mt-3 text-xs font-semibold uppercase tracking-[0.18em] text-warning">
          Dans {countdown} jours
        </p>
      ) : null}
    </div>
  );
}
