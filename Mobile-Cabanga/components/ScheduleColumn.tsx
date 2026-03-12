import { ScheduleBlockData } from "@/api/cabangaApi";
import { getTintedSubjectColor } from "@/utils/subjectColors";

interface ScheduleColumnProps {
  blocks: ScheduleBlockData[];
}

function getMinutes(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

export function ScheduleColumn({ blocks }: ScheduleColumnProps) {
  return (
    <div className="space-y-3">
      {blocks.map((block) => {
        const durationMinutes = Math.max(50, getMinutes(block.endTime) - getMinutes(block.startTime));
        const minHeight = Math.max(88, Math.round((durationMinutes / 60) * 112));

        return (
          <div className="grid grid-cols-[54px_1fr] gap-4" key={block.id}>
            <div className="pt-3 text-right font-mono text-xs tracking-[0.18em] text-muted">{block.startTime}</div>
            <div
              className="rounded-[24px] border border-line/60 px-4 py-4 shadow-card"
              style={{ backgroundColor: getTintedSubjectColor(block.subject, 0.14), minHeight }}
            >
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-ink">{block.subject}</p>
              <p className="mt-2 text-sm text-muted">
                {block.startTime} - {block.endTime}
              </p>
              {block.room ? <p className="mt-1 text-sm text-muted">Salle {block.room}</p> : null}
            </div>
          </div>
        );
      })}
    </div>
  );
}
