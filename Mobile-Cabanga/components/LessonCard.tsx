import { DiaryEntry } from "@/api/cabangaApi";
import { getSubjectColor } from "@/utils/subjectColors";

interface LessonCardProps {
  entry: DiaryEntry;
  resolvedDone: boolean;
  showTime?: boolean;
  onOpen: () => void;
}

export function LessonCard({ entry, resolvedDone, showTime = true, onOpen }: LessonCardProps) {
  return (
    <button
      className={`grid w-full grid-cols-[58px_1fr] gap-4 rounded-[26px] border px-4 py-4 text-left shadow-card transition hover:-translate-y-0.5 ${
        resolvedDone ? "border-success/30 bg-successSoft/65" : "border-line/70 bg-panel"
      }`}
      onClick={onOpen}
      type="button"
    >
      <div className="pt-1 text-right font-mono text-xs tracking-[0.18em] text-muted">
        {showTime ? entry.hour : ""}
      </div>
      <div>
        <div className="flex items-center gap-2">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: getSubjectColor(entry.lessonName) }}
          />
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-ink">{entry.lessonName}</p>
        </div>
        <div className="my-3 h-px bg-line/70" />
        <p className={`text-sm leading-6 ${resolvedDone ? "text-muted line-through" : "text-muted"}`}>
          {entry.lessonSubject}
        </p>
        {entry.homework ? (
          <p className={`mt-3 text-xs leading-5 ${resolvedDone ? "text-muted/80 line-through" : "text-ink/80"}`}>
            {entry.homework}
          </p>
        ) : null}
        {resolvedDone ? (
          <span className="mt-3 inline-flex rounded-full bg-success px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-white">
            Fait
          </span>
        ) : null}
      </div>
    </button>
  );
}
