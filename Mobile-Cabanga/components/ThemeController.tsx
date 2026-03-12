"use client";

import { useEffect } from "react";

import { useUiStore } from "@/store/uiStore";

export function ThemeController() {
  const themeMode = useUiStore((state) => state.themeMode);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", themeMode === "dark");
  }, [themeMode]);

  return null;
}
