export function LoadingCard() {
  return (
    <div className="animate-pulse rounded-[24px] border border-line/70 bg-panel px-5 py-5 shadow-card">
      <div className="h-3 w-16 rounded-full bg-panelAlt" />
      <div className="mt-4 h-4 w-40 rounded-full bg-panelAlt" />
      <div className="mt-3 h-3 w-full rounded-full bg-panelAlt" />
      <div className="mt-2 h-3 w-2/3 rounded-full bg-panelAlt" />
    </div>
  );
}
