"use client";

import { useEffect, useMemo, useState } from "react";

import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { HolidayCard } from "@/components/HolidayCard";
import { LoadingCard } from "@/components/LoadingCard";
import { PageHeader } from "@/components/PageHeader";
import { useScheduleStore } from "@/store/scheduleStore";
import { getTodayIso } from "@/utils/dateUtils";

export function HolidaysPage() {
  const fetchHolidays = useScheduleStore((state) => state.fetchHolidays);
  const holidays = useScheduleStore((state) => state.holidays);
  const loading = useScheduleStore((state) => state.holidaysLoading);
  const [showPast, setShowPast] = useState(false);

  useEffect(() => {
    void fetchHolidays();
  }, [fetchHolidays]);

  const [upcoming, past] = useMemo(() => {
    const now = getTodayIso();
    return [
      holidays.filter((holiday) => holiday.endDate >= now),
      holidays.filter((holiday) => holiday.endDate < now),
    ];
  }, [holidays]);

  return (
    <AppShell>
      <div className="space-y-6">
        <PageHeader
          eyebrow="Congés"
          title="Calendrier scolaire"
          subtitle="Périodes de fermeture et vacances issues de ton établissement."
        />

        <section className="space-y-3">
          <p className="text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-muted">Prochains congés</p>
          {loading && !holidays.length ? (
            <div className="space-y-3">
              <LoadingCard />
              <LoadingCard />
            </div>
          ) : upcoming.length ? (
            <div className="space-y-3">
              {upcoming.map((holiday) => (
                <HolidayCard holiday={holiday} key={`${holiday.name}-${holiday.startDate}`} showCountdown />
              ))}
            </div>
          ) : (
            <EmptyState icon="🏖️" title="Aucun congé à venir" description="Le calendrier ne contient pas encore de nouvelle période." />
          )}
        </section>

        {past.length ? (
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-muted">Passés</p>
              <button
                className="text-sm font-semibold text-accent transition hover:opacity-80"
                onClick={() => setShowPast((current) => !current)}
                type="button"
              >
                {showPast ? "Masquer" : "Afficher"}
              </button>
            </div>
            {showPast ? (
              <div className="space-y-3">
                {past.map((holiday) => (
                  <HolidayCard holiday={holiday} key={`${holiday.name}-${holiday.startDate}`} />
                ))}
              </div>
            ) : null}
          </section>
        ) : null}
      </div>
    </AppShell>
  );
}
