"use client";

import { ReactNode, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

import { BottomNav } from "@/components/BottomNav";
import { useAuthStore } from "@/store/authStore";
import { useUiStore } from "@/store/uiStore";

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isBootstrapping = useAuthStore((state) => state.isBootstrapping);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const setActiveTab = useUiStore((state) => state.setActiveTab);

  useEffect(() => {
    setActiveTab(pathname);
  }, [pathname, setActiveTab]);

  useEffect(() => {
    if (hasHydrated && !isBootstrapping && !isAuthenticated) {
      router.replace("/login");
    }
  }, [hasHydrated, isAuthenticated, isBootstrapping, router]);

  if (!hasHydrated || isBootstrapping || !isAuthenticated) {
    return (
      <main className="mx-auto flex min-h-screen max-w-xl items-center justify-center px-6">
        <div className="rounded-[28px] border border-line/70 bg-panel px-6 py-6 text-center shadow-card">
          <p className="font-display text-2xl text-ink">Cabanga</p>
          <p className="mt-2 text-sm text-muted">Synchronisation de la session…</p>
        </div>
      </main>
    );
  }

  return (
    <>
      <main className="mx-auto min-h-screen max-w-xl px-4 pb-28 pt-6">{children}</main>
      <BottomNav />
    </>
  );
}
