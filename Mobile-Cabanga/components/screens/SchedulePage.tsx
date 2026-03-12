"use client";

import { useEffect } from "react";

import { AppShell } from "@/components/AppShell";
import { DayTabs } from "@/components/DayTabs";
import { EmptyState } from "@/components/EmptyState";
import { LoadingCard } from "@/components/LoadingCard";
import { PageHeader } from "@/components/PageHeader";
import { ScheduleColumn } from "@/components/ScheduleColumn";
import { useScheduleStore } from "@/store/scheduleStore";

const DAY_LABELS = ["Lun", "Mar", "Mer", "Jeu", "Ven"];

export function SchedulePage() {
  const fetchSchedule = useScheduleStore((state) => state.fetchSchedule);
  const schedule = useScheduleStore((state) => state.schedule);
  const selectedDay = useScheduleStore((state) => state.selectedDay);
  const setSelectedDay = useScheduleStore((state) => state.setSelectedDay);
  const loading = useScheduleStore((state) => state.loading);
  const error = useScheduleStore((state) => state.error);

  useEffect(() => {
    void fetchSchedule();
  }, [fetchSchedule]);

  const blocks = schedule[selectedDay] ?? [];

  return (
    <AppShell>
      <div className="space-y-5">
        <PageHeader
          eyebrow="Horaire"
          title="Emploi du temps"
          subtitle="Vue hebdomadaire normalisée depuis l'API Cabanga."
        />
        <DayTabs
          onSelect={(index) => setSelectedDay(index + 1)}
          tabs={DAY_LABELS.map((label, index) => ({
            label,
            meta: "Jour",
            active: selectedDay === index + 1,
            badge: schedule[index + 1]?.length ? `${schedule[index + 1].length} cours` : "Libre",
          }))}
        />

        {loading && !blocks.length ? (
          <div className="space-y-3">
            <LoadingCard />
            <LoadingCard />
          </div>
        ) : error && !blocks.length ? (
          <EmptyState icon="🗓️" title="Horaire indisponible" description={error} />
        ) : blocks.length ? (
          <ScheduleColumn blocks={blocks} />
        ) : (
          <EmptyState icon="🌤️" title="Aucun bloc ce jour-là" description="Aucune période de cours n'est remontée pour cette journée." />
        )}
      </div>
    </AppShell>
  );
}
