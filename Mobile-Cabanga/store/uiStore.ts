"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { getBrowserStorage } from "@/utils/storage";

export type ThemeMode = "light" | "dark";

interface UiStoreState {
  localHomeworkOverrides: Record<string, boolean>;
  activeTab: string;
  isOffline: boolean;
  themeMode: ThemeMode;
  setHomeworkDone: (entryId: string | number, value: boolean) => void;
  toggleHomeworkDone: (entryId: string | number, fallback?: boolean) => boolean;
  setActiveTab: (tab: string) => void;
  setOffline: (offline: boolean) => void;
  setThemeMode: (themeMode: ThemeMode) => void;
  clearHomeworkOverrides: () => void;
  resetUi: () => void;
}

export const useUiStore = create<UiStoreState>()(
  persist(
    (set, get) => ({
      localHomeworkOverrides: {},
      activeTab: "/diary",
      isOffline: false,
      themeMode: "light",
      setHomeworkDone: (entryId, value) =>
        set((state) => ({
          localHomeworkOverrides: {
            ...state.localHomeworkOverrides,
            [String(entryId)]: value,
          },
        })),
      toggleHomeworkDone: (entryId, fallback = false) => {
        const key = String(entryId);
        const nextValue = !(get().localHomeworkOverrides[key] ?? fallback);
        get().setHomeworkDone(key, nextValue);
        return nextValue;
      },
      setActiveTab: (tab) => set({ activeTab: tab }),
      setOffline: (offline) => set({ isOffline: offline }),
      setThemeMode: (themeMode) => set({ themeMode }),
      clearHomeworkOverrides: () => set({ localHomeworkOverrides: {} }),
      resetUi: () =>
        set({
          localHomeworkOverrides: {},
          activeTab: "/diary",
          isOffline: false,
        }),
    }),
    {
      name: "cabanga-ui-store",
      storage: createJSONStorage(() => getBrowserStorage("local")),
      partialize: (state) => ({
        localHomeworkOverrides: state.localHomeworkOverrides,
        activeTab: state.activeTab,
        themeMode: state.themeMode,
      }),
    },
  ),
);
