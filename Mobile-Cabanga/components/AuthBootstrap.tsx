"use client";

import { useEffect, useRef } from "react";

import { useAuthStore } from "@/store/authStore";

export function AuthBootstrap() {
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const bootstrap = useAuthStore((state) => state.bootstrap);
  const attemptedRef = useRef(false);

  useEffect(() => {
    if (!hasHydrated || attemptedRef.current) {
      return;
    }

    attemptedRef.current = true;
    void bootstrap();
  }, [bootstrap, hasHydrated]);

  return null;
}
