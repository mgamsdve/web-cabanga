"use client";

import { useEffect, useMemo, useState } from "react";

import { DiaryEntry } from "@/api/cabangaApi";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { HomeworkItem } from "@/components/HomeworkItem";
import { LessonCard } from "@/components/LessonCard";
import { LessonDetailsDialog } from "@/components/LessonDetailsDialog";
import { LoadingCard } from "@/components/LoadingCard";
import { PageHeader } from "@/components/PageHeader";
import { useAuthStore } from "@/store/authStore";
import { useDiaryStore } from "@/store/diaryStore";
import { useUiStore } from "@/store/uiStore";
import { formatDayLabel, getMondayOfWeek, getNextSchoolDay, getTodayIso } from "@/utils/dateUtils";
import { BellIcon, RefreshIcon } from "@/utils/icons";

export function HomePage() {
  const profile = useAuthStore((state) => state.profile);
  const fetchWeek = useDiaryStore((state) => state.fetchWeek);
  const weeksCache = useDiaryStore((state) => state.weeksCache);
  const loading = useDiaryStore((state) => state.loading);
  const refreshing = useDiaryStore((state) => state.refreshing);
  const localHomeworkOverrides = useUiStore((state) => state.localHomeworkOverrides);
  const [selectedEntry, setSelectedEntry] = useState<DiaryEntry | null>(null);

  const todayIso = useMemo(() => getTodayIso(), []);
  const todayWeek = useMemo(() => getMondayOfWeek(new Date()), []);
  const nextSchoolDay = useMemo(() => getNextSchoolDay(todayIso), [todayIso]);
  const nextSchoolWeek = useMemo(
    () => getMondayOfWeek(new Date(`${nextSchoolDay}T12:00:00`)),
    [nextSchoolDay],
  );

  useEffect(() => {
    void fetchWeek(todayWeek);

    if (nextSchoolWeek !== todayWeek) {
      void fetchWeek(nextSchoolWeek, { keepSelectedDay: true });
    }
  }, [fetchWeek, nextSchoolWeek, todayWeek]);

  const todayEntries = weeksCache[todayWeek]?.days[todayIso] ?? [];
  const tomorrowEntries = weeksCache[nextSchoolWeek]?.days[nextSchoolDay] ?? [];
  const resolvedTomorrowEntries = tomorrowEntries.filter((entry) => {
    const resolvedDone = localHomeworkOverrides[String(entry.id)] ?? entry.homeworkDone;
    return !resolvedDone;
  });

  return (
    <AppShell>
      <div className="space-y-6">
        <PageHeader
          eyebrow="Aujourd'hui"
          title={`Bonjour, ${profile?.firstName ?? "toi"}`}
          subtitle={formatDayLabel(todayIso)}
          aside={
            <div className="flex gap-2">
              <button
                className="rounded-full border border-line/70 bg-panel p-3 text-muted transition hover:text-accent"
                onClick={() => {
                  void fetchWeek(todayWeek, { force: true });
                }}
                type="button"
              >
                <RefreshIcon size={18} />
              </button>
              <div className="rounded-full border border-line/70 bg-panel p-3 text-muted">
                <BellIcon size={18} />
              </div>
            </div>
          }
        />

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-muted">Aujourd&apos;hui</p>
            {refreshing ? <span className="text-xs text-muted">Actualisation…</span> : null}
          </div>
          {loading && !weeksCache[todayWeek] ? (
            <div className="space-y-3">
              <LoadingCard />
              <LoadingCard />
            </div>
          ) : todayEntries.length ? (
            <div className="space-y-3">
              {todayEntries.map((entry, index) => (
                <LessonCard
                  entry={entry}
                  key={entry.id}
                  onOpen={() => setSelectedEntry(entry)}
                  resolvedDone={localHomeworkOverrides[String(entry.id)] ?? entry.homeworkDone}
                  showTime={index === 0 || entry.hour !== todayEntries[index - 1]?.hour}
                />
              ))}
            </div>
          ) : (
            <EmptyState icon="🎉" title="Pas de cours aujourd'hui" description="Aucune leçon n'est prévue pour la journée." />
          )}
        </section>

        <section className="space-y-3">
          <p className="text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-muted">À rendre demain</p>
          {resolvedTomorrowEntries.length ? (
            <div className="space-y-3">
              {resolvedTomorrowEntries.map((entry) => (
                <HomeworkItem
                  isDone={localHomeworkOverrides[String(entry.id)] ?? entry.homeworkDone}
                  isUrgent
                  key={entry.id}
                  onOpen={() => setSelectedEntry(entry)}
                  subject={entry.lessonName}
                  text={entry.homework ?? entry.lessonSubject}
                />
              ))}
            </div>
          ) : (
            <EmptyState icon="📝" title="Aucun devoir urgent" description="Rien à rendre pour le prochain jour d'école." />
          )}
        </section>
      </div>
      <LessonDetailsDialog entry={selectedEntry} onClose={() => setSelectedEntry(null)} />
    </AppShell>
  );
}
