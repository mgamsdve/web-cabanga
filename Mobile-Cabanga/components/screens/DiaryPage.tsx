"use client";

import { useEffect, useMemo, useState } from "react";

import { DiaryEntry } from "@/api/cabangaApi";
import { AppShell } from "@/components/AppShell";
import { DayTabs } from "@/components/DayTabs";
import { EmptyState } from "@/components/EmptyState";
import { LessonCard } from "@/components/LessonCard";
import { LessonDetailsDialog } from "@/components/LessonDetailsDialog";
import { LoadingCard } from "@/components/LoadingCard";
import { PageHeader } from "@/components/PageHeader";
import { WeekNavigator } from "@/components/WeekNavigator";
import { useDiaryStore } from "@/store/diaryStore";
import { useUiStore } from "@/store/uiStore";
import {
  addDays,
  formatDayLabel,
  formatWeekLabel,
  getCurrentWeekRange,
  getInitialSelectedWeekday,
  getMondayOfWeek,
  getShortDayLabel,
  getWeekDates,
  isToday,
} from "@/utils/dateUtils";

export function DiaryPage() {
  const fetchWeek = useDiaryStore((state) => state.fetchWeek);
  const setSelectedDay = useDiaryStore((state) => state.setSelectedDay);
  const refreshWeek = useDiaryStore((state) => state.refreshWeek);
  const currentWeek = useDiaryStore((state) => state.currentWeek);
  const selectedDay = useDiaryStore((state) => state.selectedDay);
  const weeksCache = useDiaryStore((state) => state.weeksCache);
  const loading = useDiaryStore((state) => state.loading);
  const refreshing = useDiaryStore((state) => state.refreshing);
  const error = useDiaryStore((state) => state.error);
  const localHomeworkOverrides = useUiStore((state) => state.localHomeworkOverrides);
  const isOffline = useUiStore((state) => state.isOffline);
  const [selectedEntry, setSelectedEntry] = useState<DiaryEntry | null>(null);

  useEffect(() => {
    void fetchWeek(currentWeek);
  }, [currentWeek, fetchWeek]);

  const currentWeekIso = getCurrentWeekRange().monday;
  const weekDates = useMemo(() => getWeekDates(currentWeek), [currentWeek]);
  const selectedDayIndex = Math.max(0, weekDates.indexOf(selectedDay));
  const weekData = weeksCache[currentWeek];
  const entries = weekData?.days[selectedDay] ?? [];
  const weekLabel = formatWeekLabel(currentWeek, addDays(currentWeek, 4));

  const handlePrevWeek = () => {
    const previousWeek = addDays(currentWeek, -7);
    void fetchWeek(previousWeek);
    setSelectedDay(getWeekDates(previousWeek)[getInitialSelectedWeekday(previousWeek)]);
  };

  const handleNextWeek = () => {
    const nextWeek = addDays(currentWeek, 7);
    void fetchWeek(nextWeek);
    setSelectedDay(getWeekDates(nextWeek)[getInitialSelectedWeekday(nextWeek)]);
  };

  const handleGoToToday = () => {
    const todayWeek = getMondayOfWeek(new Date());
    void fetchWeek(todayWeek);
    setSelectedDay(getWeekDates(todayWeek)[getInitialSelectedWeekday(todayWeek)]);
  };

  return (
    <AppShell>
      <div className="space-y-5">
        <PageHeader
          eyebrow="Agenda"
          title="Journal de classe"
          subtitle={formatDayLabel(selectedDay)}
        />
        <WeekNavigator
          isCurrentWeek={currentWeek === currentWeekIso}
          onGoToToday={handleGoToToday}
          onNextWeek={handleNextWeek}
          onPrevWeek={handlePrevWeek}
          weekLabel={weekLabel}
        />
        <DayTabs
          onSelect={(index) => setSelectedDay(weekDates[index])}
          tabs={weekDates.map((date, index) => ({
            label: getShortDayLabel(date),
            meta: date.slice(-2),
            active: index === selectedDayIndex,
            badge: isToday(date) ? "Aujourd'hui" : weekData?.days[date]?.length ? "Cours" : "Vide",
          }))}
        />

        {isOffline && weekData ? (
          <div className="rounded-full bg-accentSoft px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-accent">
            Données hors ligne
          </div>
        ) : null}

        {loading && !weekData ? (
          <div className="space-y-3">
            <LoadingCard />
            <LoadingCard />
            <LoadingCard />
          </div>
        ) : error && !weekData ? (
          <EmptyState icon="⚠️" title="Impossible de charger les données" description="Réessaie ou reconnecte-toi à Cabanga." />
        ) : entries.length ? (
          <div className="space-y-3">
            {entries.map((entry, index) => (
              <LessonCard
                entry={entry}
                key={entry.id}
                onOpen={() => setSelectedEntry(entry)}
                resolvedDone={localHomeworkOverrides[String(entry.id)] ?? entry.homeworkDone}
                showTime={index === 0 || entry.hour !== entries[index - 1]?.hour}
              />
            ))}
          </div>
        ) : (
          <EmptyState icon="📚" title="Pas d'entrées pour ce jour" description="Cette journée n'a ni cours ni devoirs." />
        )}

        <button
          className="w-full rounded-full border border-line/70 bg-panel px-5 py-3 text-sm font-semibold text-ink transition hover:border-accent hover:text-accent"
          onClick={() => {
            void refreshWeek();
          }}
          type="button"
        >
          {refreshing ? "Actualisation…" : "Actualiser la semaine"}
        </button>
      </div>
      <LessonDetailsDialog entry={selectedEntry} onClose={() => setSelectedEntry(null)} />
    </AppShell>
  );
}
