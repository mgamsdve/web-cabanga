"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { clearPendingOAuthSession, exchangeAuthorizationCode, refreshWithToken } from "@/api/auth";
import { CabangaProfile, configureApiClient, getProfiles } from "@/api/cabangaApi";
import { useDiaryStore } from "@/store/diaryStore";
import { useScheduleStore } from "@/store/scheduleStore";
import { useUiStore } from "@/store/uiStore";
import { getBrowserStorage } from "@/utils/storage";

export interface UserProfile extends CabangaProfile {
  email?: string;
}

interface LogoutOptions {
  silent?: boolean;
}

interface AuthStoreState {
  accessToken: string | null;
  refreshToken: string | null;
  profile: UserProfile | null;
  studentId: number | null;
  schoolId: string | null;
  isAuthenticated: boolean;
  isBootstrapping: boolean;
  hasHydrated: boolean;
  authError: string | null;
  bootstrap: () => Promise<void>;
  completeOAuthLogin: (code: string, verifier: string, redirectUri: string) => Promise<void>;
  refreshSession: () => Promise<string | null>;
  logout: (options?: LogoutOptions) => Promise<void>;
  setHydrated: (value: boolean) => void;
}

function pickPrimaryStudent(profiles: CabangaProfile[]) {
  return (
    profiles.find((profile) => profile.student || profile.type === "STUDENT") ??
    profiles[0] ??
    null
  );
}

async function fetchResolvedProfile() {
  const profiles = await getProfiles();
  const profile = pickPrimaryStudent(profiles);

  if (!profile) {
    throw new Error("Aucun profil étudiant Cabanga trouvé.");
  }

  return {
    ...profile,
    email: profile.email ?? undefined,
  };
}

export const useAuthStore = create<AuthStoreState>()(
  persist(
    (set, get) => ({
      accessToken: null,
      refreshToken: null,
      profile: null,
      studentId: null,
      schoolId: null,
      isAuthenticated: false,
      isBootstrapping: true,
      hasHydrated: false,
      authError: null,
      setHydrated: (value) => set({ hasHydrated: value }),
      bootstrap: async () => {
        const { hasHydrated, refreshToken: currentRefreshToken } = get();

        if (!hasHydrated) {
          return;
        }

        if (!currentRefreshToken) {
          set({ isAuthenticated: false, isBootstrapping: false });
          return;
        }

        set({ isBootstrapping: true, authError: null });

        try {
          const accessToken = await get().refreshSession();

          if (!accessToken) {
            set({ isAuthenticated: false, isBootstrapping: false });
            return;
          }

          const profile = await fetchResolvedProfile();

          set({
            profile,
            studentId: profile.id,
            schoolId: profile.schoolId,
            isAuthenticated: true,
            isBootstrapping: false,
          });
        } catch (error) {
          await get().logout({ silent: true });
          set({
            authError: error instanceof Error ? error.message : "Impossible de restaurer la session.",
            isBootstrapping: false,
          });
        }
      },
      completeOAuthLogin: async (code, verifier, redirectUri) => {
        set({ isBootstrapping: true, authError: null });

        try {
          const tokens = await exchangeAuthorizationCode(code, verifier, redirectUri);

          set({
            accessToken: tokens.access_token,
            refreshToken: tokens.refresh_token,
          });

          clearPendingOAuthSession();

          const profile = await fetchResolvedProfile();

          set({
            accessToken: tokens.access_token,
            refreshToken: tokens.refresh_token,
            profile,
            studentId: profile.id,
            schoolId: profile.schoolId,
            isAuthenticated: true,
            isBootstrapping: false,
            authError: null,
          });
        } catch (error) {
          clearPendingOAuthSession();
          set({
            accessToken: null,
            refreshToken: null,
            profile: null,
            studentId: null,
            schoolId: null,
            isAuthenticated: false,
            isBootstrapping: false,
            authError: error instanceof Error ? error.message : "Erreur inconnue pendant la connexion.",
          });
          throw error;
        }
      },
      refreshSession: async () => {
        const currentRefreshToken = get().refreshToken;

        if (!currentRefreshToken) {
          return null;
        }

        try {
          const tokens = await refreshWithToken(currentRefreshToken);

          set({
            accessToken: tokens.access_token,
            refreshToken: tokens.refresh_token,
          });

          return tokens.access_token;
        } catch {
          await get().logout({ silent: true });
          return null;
        }
      },
      logout: async () => {
        clearPendingOAuthSession();
        useUiStore.getState().resetUi();
        useDiaryStore.getState().reset();
        useScheduleStore.getState().reset();

        set({
          accessToken: null,
          refreshToken: null,
          profile: null,
          studentId: null,
          schoolId: null,
          isAuthenticated: false,
          isBootstrapping: false,
          authError: null,
        });
      },
    }),
    {
      name: "cabanga-auth-store",
      storage: createJSONStorage(() => getBrowserStorage("local")),
      partialize: (state) => ({
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        profile: state.profile,
        studentId: state.studentId,
        schoolId: state.schoolId,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    },
  ),
);

configureApiClient({
  getAccessToken: () => useAuthStore.getState().accessToken,
  refreshAccessToken: () => useAuthStore.getState().refreshSession(),
  onUnauthorized: () => useAuthStore.getState().logout({ silent: true }),
});
