"use client";

import { AppShell } from "@/components/AppShell";
import { PageHeader } from "@/components/PageHeader";
import { useAuthStore } from "@/store/authStore";
import { useDiaryStore } from "@/store/diaryStore";
import { useScheduleStore } from "@/store/scheduleStore";
import { useUiStore } from "@/store/uiStore";

function InfoRow({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-[24px] border border-line/70 bg-panel px-5 py-4 shadow-card">
      <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-muted">{label}</p>
      <p className="mt-2 text-sm text-ink">{value}</p>
    </div>
  );
}

export function ProfilePage() {
  const profile = useAuthStore((state) => state.profile);
  const studentId = useAuthStore((state) => state.studentId);
  const schoolId = useAuthStore((state) => state.schoolId);
  const logout = useAuthStore((state) => state.logout);
  const clearDiaryCache = useDiaryStore((state) => state.clearCache);
  const clearScheduleCache = useScheduleStore((state) => state.clearCache);
  const clearHomeworkOverrides = useUiStore((state) => state.clearHomeworkOverrides);
  const themeMode = useUiStore((state) => state.themeMode);
  const setThemeMode = useUiStore((state) => state.setThemeMode);

  const initials = `${profile?.firstName?.charAt(0) ?? ""}${profile?.lastName?.charAt(0) ?? ""}`.toUpperCase();

  return (
    <AppShell>
      <div className="space-y-6">
        <PageHeader eyebrow="Profil" title="Compte élève" subtitle="Informations Cabanga et préférences locales." />

        <section className="rounded-[32px] border border-line/70 bg-panel px-6 py-7 text-center shadow-card">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-accent text-2xl font-semibold text-white">
            {initials || "?"}
          </div>
          <h2 className="mt-4 font-display text-3xl text-ink">
            {profile?.firstName} {profile?.lastName}
          </h2>
          <p className="mt-2 text-sm text-muted">{profile?.email ?? "Email indisponible"}</p>
        </section>

        <div className="grid gap-3">
          <InfoRow label="École" value={schoolId ?? "-"} />
          <InfoRow label="ID élève" value={studentId ?? "-"} />
          <InfoRow label="Profil" value={profile?.type ?? "STUDENT"} />
        </div>

        <section className="space-y-3 rounded-[28px] border border-line/70 bg-panel px-5 py-5 shadow-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-muted">Apparence</p>
              <p className="mt-2 text-sm text-muted">Bascule claire ou sombre pour l'interface web.</p>
            </div>
            <button
              className="rounded-full bg-panelAlt px-4 py-2 text-sm font-semibold text-ink transition hover:bg-accentSoft hover:text-accent"
              onClick={() => setThemeMode(themeMode === "dark" ? "light" : "dark")}
              type="button"
            >
              {themeMode === "dark" ? "Mode clair" : "Mode sombre"}
            </button>
          </div>
        </section>

        <section className="space-y-3 rounded-[28px] border border-line/70 bg-panel px-5 py-5 shadow-card">
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-muted">Données locales</p>
          <button
            className="w-full rounded-full border border-line/70 px-4 py-3 text-sm font-semibold text-ink transition hover:border-accent hover:text-accent"
            onClick={() => {
              clearDiaryCache();
              clearScheduleCache();
              clearHomeworkOverrides();
            }}
            type="button"
          >
            Vider le cache
          </button>
        </section>

        <button
          className="w-full rounded-full bg-danger px-5 py-4 text-sm font-semibold text-white transition hover:brightness-110"
          onClick={() => {
            void logout();
          }}
          type="button"
        >
          Se déconnecter
        </button>
      </div>
    </AppShell>
  );
}
