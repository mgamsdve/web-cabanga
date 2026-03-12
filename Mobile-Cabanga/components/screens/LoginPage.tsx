"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import {
  clearPendingOAuthSession,
  loadPendingOAuthSession,
  parseRedirectFragment,
  prepareOAuthSession,
} from "@/api/auth";
import { useAuthStore } from "@/store/authStore";
import { ArrowRightIcon } from "@/utils/icons";

const POPUP_FEATURES = "popup=yes,width=520,height=760,menubar=no,toolbar=no,status=no";
const CABANGA_REDIRECT_PREFIXES = ["https://app.cabanga.be/#", "https://app.cabanga.be/app#"];

export function LoginPage() {
  const router = useRouter();
  const popupRef = useRef<Window | null>(null);
  const popupPollRef = useRef<number | null>(null);
  const isHandlingRedirectRef = useRef(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const completeOAuthLogin = useAuthStore((state) => state.completeOAuthLogin);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);

  useEffect(() => {
    if (hasHydrated && isAuthenticated) {
      router.replace("/");
    }
  }, [hasHydrated, isAuthenticated, router]);

  useEffect(() => {
    return () => {
      if (popupPollRef.current !== null) {
        window.clearInterval(popupPollRef.current);
      }
    };
  }, []);

  const finalizeOAuthLogin = async (authorizationCode: string) => {
    const pending = loadPendingOAuthSession();

    popupRef.current?.close();

    if (popupPollRef.current !== null) {
      window.clearInterval(popupPollRef.current);
      popupPollRef.current = null;
    }

    if (!pending) {
      setError("Session OAuth introuvable. Relance la connexion.");
      setLoading(false);
      return;
    }

    try {
      await completeOAuthLogin(authorizationCode, pending.codeVerifier, pending.redirectUri);
      router.replace("/");
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Erreur inconnue pendant la connexion Cabanga.",
      );
    } finally {
      setLoading(false);
      isHandlingRedirectRef.current = false;
    }
  };

  const handlePopupRedirect = async (popupUrl: string) => {
    if (isHandlingRedirectRef.current) {
      return;
    }

    const pending = loadPendingOAuthSession();

    if (!pending) {
      clearPendingOAuthSession();
      setError("Session OAuth introuvable. Relance la connexion.");
      setLoading(false);
      return;
    }

    const redirect = parseRedirectFragment(popupUrl);

    if (!redirect.code && !redirect.error) {
      return;
    }

    isHandlingRedirectRef.current = true;

    if (redirect.error) {
      popupRef.current?.close();

      if (popupPollRef.current !== null) {
        window.clearInterval(popupPollRef.current);
        popupPollRef.current = null;
      }

      clearPendingOAuthSession();
      setError(
        redirect.errorDescription
          ? `Cabanga a refusé la connexion: ${redirect.errorDescription}`
          : `Cabanga a refusé la connexion: ${redirect.error}`,
      );
      setLoading(false);
      isHandlingRedirectRef.current = false;
      return;
    }

    if (!redirect.state || redirect.state !== pending.state) {
      popupRef.current?.close();

      if (popupPollRef.current !== null) {
        window.clearInterval(popupPollRef.current);
        popupPollRef.current = null;
      }

      clearPendingOAuthSession();
      setError("État OAuth invalide retourné par Cabanga.");
      setLoading(false);
      isHandlingRedirectRef.current = false;
      return;
    }

    if (!redirect.code) {
      clearPendingOAuthSession();
      setError("Code d'autorisation introuvable dans la redirection Cabanga.");
      setLoading(false);
      isHandlingRedirectRef.current = false;
      return;
    }

    await finalizeOAuthLogin(redirect.code);
  };

  const stopPolling = () => {
    if (popupPollRef.current !== null) {
      window.clearInterval(popupPollRef.current);
      popupPollRef.current = null;
    }
  };

  const handleClosedPopup = () => {
    stopPolling();
    clearPendingOAuthSession();
    setLoading(false);
    isHandlingRedirectRef.current = false;
  };

  const pollPopupLocation = async () => {
    const popup = popupRef.current;

    if (!popup) {
      handleClosedPopup();
      return;
    }

    if (popup.closed) {
      handleClosedPopup();
      return;
    }

    try {
      const popupUrl = popup.location.href;

      if (!CABANGA_REDIRECT_PREFIXES.some((prefix) => popupUrl.startsWith(prefix))) {
        return;
      }

      await handlePopupRedirect(popupUrl);
    } catch {
      // Ignore cross-origin reads while the popup is still navigating.
    }
  };

  const handleLogin = async () => {
    setLoading(true);
    setError(null);
    isHandlingRedirectRef.current = false;

    try {
      const { authorizationUrl } = await prepareOAuthSession();
      const popup = window.open(authorizationUrl, "cabanga-oauth", POPUP_FEATURES);

      if (!popup) {
        clearPendingOAuthSession();
        setError("La fenêtre popup a été bloquée par le navigateur.");
        setLoading(false);
        return;
      }

      popupRef.current = popup;
      popup.focus();

      popupPollRef.current = window.setInterval(() => {
        void pollPopupLocation();
      }, 150);
    } catch (caughtError) {
      clearPendingOAuthSession();
      setError(
        caughtError instanceof Error ? caughtError.message : "Impossible d'initialiser la connexion Cabanga.",
      );
      setLoading(false);
      isHandlingRedirectRef.current = false;
    }
  };

  return (
    <main className="mx-auto flex min-h-screen max-w-xl items-center px-4 py-10">
      <div className="w-full rounded-[36px] border border-line/70 bg-panel p-7 shadow-soft">
        <div className="rounded-[28px] border border-line/70 bg-paper-grid bg-[size:18px_18px] px-5 py-4">
          <p className="text-[0.72rem] font-semibold uppercase tracking-[0.28em] text-accent">CABANGA</p>
          <h1 className="mt-4 font-display text-4xl leading-none text-ink">Connexion scolaire</h1>
          <p className="mt-3 text-sm leading-6 text-muted">
            Authentifie-toi via le portail officiel Cabanga avec le flux OAuth PKCE.
          </p>
        </div>

        <div className="mt-6 space-y-4 rounded-[28px] bg-appBg/55 p-5">
          <div className="rounded-[22px] border border-line/70 bg-panel px-4 py-4">
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-muted">OAuth</p>
            <p className="mt-2 text-sm leading-6 text-muted">
              Le navigateur ouvre une popup sécurisée sur Cabanga, surveille le retour vers
              <span className="font-semibold text-ink"> https://app.cabanga.be/</span>, puis échange le code OAuth pour créer la session.
            </p>
          </div>

          <button
            className="flex w-full items-center justify-center gap-3 rounded-full bg-accent px-5 py-4 text-sm font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-70"
            disabled={loading}
            onClick={handleLogin}
            type="button"
          >
            <span>{loading ? "Connexion en cours…" : "Se connecter avec Cabanga"}</span>
            <ArrowRightIcon size={18} />
          </button>

          {error ? (
            <p className="rounded-[18px] border border-danger/25 bg-danger/10 px-4 py-3 text-sm text-danger">{error}</p>
          ) : null}

          <div className="rounded-[22px] border border-line/70 bg-panelAlt/60 px-4 py-4 text-sm leading-6 text-muted">
            <p className="font-semibold text-ink">Redirect Cabanga</p>
            <p>https://app.cabanga.be/</p>
            <p className="mt-2">
              Le polling de la popup attend explicitement le fragment <span className="font-semibold text-ink">app.cabanga.be/#...</span> pour extraire le code OAuth.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
