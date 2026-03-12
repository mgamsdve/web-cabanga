export default function Loading() {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl items-center justify-center px-6">
      <div className="rounded-[28px] border border-line/70 bg-panel px-6 py-6 text-center shadow-card">
        <p className="font-display text-2xl text-ink">Cabanga</p>
        <p className="mt-2 text-sm text-muted">Chargement de l'application…</p>
      </div>
    </main>
  );
}
