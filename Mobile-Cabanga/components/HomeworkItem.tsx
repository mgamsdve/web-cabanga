interface HomeworkItemProps {
  subject: string;
  text: string;
  isDone: boolean;
  isUrgent?: boolean;
  onOpen: () => void;
}

export function HomeworkItem({ subject, text, isDone, isUrgent = false, onOpen }: HomeworkItemProps) {
  return (
    <button
      className="relative w-full rounded-[24px] border border-line/70 bg-panel px-5 py-4 text-left shadow-card transition hover:-translate-y-0.5"
      onClick={onOpen}
      type="button"
    >
      {isUrgent ? <span className="absolute left-3 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-warning" /> : null}
      <p className="pl-2 text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-muted">{subject}</p>
      <p className={`mt-2 pl-2 text-sm leading-6 ${isDone ? "text-muted line-through" : "text-ink"}`}>{text}</p>
    </button>
  );
}
