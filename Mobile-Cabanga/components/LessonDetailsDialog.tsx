"use client";

import { DiaryEntry } from "@/api/cabangaApi";
import { useUiStore } from "@/store/uiStore";

interface LessonDetailsDialogProps {
  entry: DiaryEntry | null;
  onClose: () => void;
}

export function LessonDetailsDialog({ entry, onClose }: LessonDetailsDialogProps) {
  const toggleHomeworkDone = useUiStore((state) => state.toggleHomeworkDone);
  const localHomeworkOverrides = useUiStore((state) => state.localHomeworkOverrides);

  if (!entry) {
    return null;
  }

  const resolvedDone = localHomeworkOverrides[String(entry.id)] ?? entry.homeworkDone;

  return (
    <div className="fixed inset-0 z-50 flex items-end bg-ink/35 p-4 md:items-center md:justify-center">
      <button aria-label="Fermer" className="absolute inset-0" onClick={onClose} type="button" />
      <div className="relative z-10 w-full max-w-lg rounded-[30px] border border-line/70 bg-panel px-6 py-6 shadow-soft">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-muted">{entry.hour}</p>
            <h3 className="mt-2 font-display text-2xl text-ink">{entry.lessonName}</h3>
          </div>
          <button className="text-sm font-semibold text-muted transition hover:text-ink" onClick={onClose} type="button">
            Fermer
          </button>
        </div>
        <div className="mt-5 space-y-4 text-sm leading-6 text-muted">
          <p>{entry.lessonSubject}</p>
          {entry.homework ? (
            <div className="rounded-[22px] bg-panelAlt/75 px-4 py-4">
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-muted">Devoir</p>
              <p className={`mt-2 ${resolvedDone ? "line-through" : ""}`}>{entry.homework}</p>
            </div>
          ) : null}
        </div>
        <div className="mt-6 flex gap-3">
          <button
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              resolvedDone ? "bg-success text-white" : "bg-accent text-white"
            }`}
            onClick={() => {
              toggleHomeworkDone(entry.id, entry.homeworkDone);
            }}
            type="button"
          >
            {resolvedDone ? "Marquer comme non fait" : "Marquer comme fait"}
          </button>
        </div>
      </div>
    </div>
  );
}
