import axios from "axios";

import {
  generateCodeChallenge,
  generateCodeVerifier,
  generateNonce,
  generateState,
} from "@/utils/pkce";

const REALM_BASE_URL = "https://login.scolares.be/auth/realms/horizon/protocol/openid-connect";
const AUTHORIZATION_ENDPOINT = `${REALM_BASE_URL}/auth`;
const TOKEN_ENDPOINT = `${REALM_BASE_URL}/token`;
const OAUTH_CLIENT_ID = "cabanga-frontend";
const OAUTH_REDIRECT_URI = "https://app.cabanga.be/";
const PENDING_OAUTH_KEY = "cabanga.pendingOAuth";

export interface AuthTokenResponse {
  access_token: string;
  expires_in: number;
  refresh_expires_in: number;
  refresh_token: string;
  token_type: "Bearer";
  id_token?: string;
  session_state?: string;
  scope?: string;
}

export interface PendingOAuthSession {
  state: string;
  nonce: string;
  codeVerifier: string;
  redirectUri: string;
}

interface RedirectResult {
  state: string | null;
  sessionState: string | null;
  code: string | null;
  error: string | null;
  errorDescription: string | null;
}

function extractErrorDetail(data: unknown) {
  if (!data || typeof data !== "object") {
    return null;
  }

  const record = data as Record<string, unknown>;
  const detail =
    record.error_description ??
    record.error ??
    record.message ??
    record.detail;

  return typeof detail === "string" ? detail : null;
}

function formatAxiosError(error: unknown, fallbackMessage: string) {
  if (!axios.isAxiosError(error)) {
    return error instanceof Error ? error : new Error(fallbackMessage);
  }

  const status = error.response?.status;
  const detail = extractErrorDetail(error.response?.data);

  if (!error.response) {
    return new Error(`Erreur réseau pendant la connexion Cabanga: ${error.message}`);
  }

  if (status === 400 || status === 401) {
    return new Error(detail ? `Connexion refusée par Cabanga: ${detail}` : "Connexion refusée par Cabanga.");
  }

  return new Error(
    detail
      ? `${fallbackMessage} (HTTP ${status ?? "inconnu"}): ${detail}`
      : `${fallbackMessage} (HTTP ${status ?? "inconnu"}).`,
  );
}

function buildAuthorizationUrl(params: {
  state: string;
  nonce: string;
  codeChallenge: string;
  redirectUri: string;
}) {
  const url = new URL(AUTHORIZATION_ENDPOINT);

  url.searchParams.set("client_id", OAUTH_CLIENT_ID);
  url.searchParams.set("redirect_uri", params.redirectUri);
  url.searchParams.set("response_mode", "fragment");
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "openid");
  url.searchParams.set("nonce", params.nonce);
  url.searchParams.set("state", params.state);
  url.searchParams.set("code_challenge", params.codeChallenge);
  url.searchParams.set("code_challenge_method", "S256");

  return url.toString();
}

async function postTokenRequest(params: Record<string, string>) {
  const body = new URLSearchParams(params);

  try {
    const response = await axios.post<AuthTokenResponse>(TOKEN_ENDPOINT, body.toString(), {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      timeout: 10000,
    });

    return response.data;
  } catch (error) {
    throw formatAxiosError(error, "Échec de l'appel au serveur de connexion Cabanga");
  }
}

export async function prepareOAuthSession() {
  const codeVerifier = generateCodeVerifier();
  const codeChallenge = await generateCodeChallenge(codeVerifier);
  const state = generateState();
  const nonce = generateNonce();
  const redirectUri = OAUTH_REDIRECT_URI;

  const pending: PendingOAuthSession = {
    state,
    nonce,
    codeVerifier,
    redirectUri,
  };

  if (typeof window !== "undefined") {
    window.sessionStorage.setItem(PENDING_OAUTH_KEY, JSON.stringify(pending));
  }

  return {
    authorizationUrl: buildAuthorizationUrl({
      state,
      nonce,
      codeChallenge,
      redirectUri,
    }),
    pending,
  };
}

export function loadPendingOAuthSession() {
  if (typeof window === "undefined") {
    return null;
  }

  const value = window.sessionStorage.getItem(PENDING_OAUTH_KEY);

  if (!value) {
    return null;
  }

  try {
    return JSON.parse(value) as PendingOAuthSession;
  } catch {
    return null;
  }
}

export function clearPendingOAuthSession() {
  if (typeof window !== "undefined") {
    window.sessionStorage.removeItem(PENDING_OAUTH_KEY);
  }
}

export function parseRedirectFragment(url: string): RedirectResult {
  const [, fragment = ""] = url.split("#");
  const params = new URLSearchParams(fragment);

  return {
    state: params.get("state"),
    sessionState: params.get("session_state"),
    code: params.get("code"),
    error: params.get("error"),
    errorDescription: params.get("error_description"),
  };
}

export async function exchangeAuthorizationCode(code: string, codeVerifier: string, redirectUri: string) {
  return postTokenRequest({
    grant_type: "authorization_code",
    client_id: OAUTH_CLIENT_ID,
    code,
    redirect_uri: redirectUri,
    code_verifier: codeVerifier,
  });
}

export async function refreshWithToken(refreshToken: string) {
  return postTokenRequest({
    grant_type: "refresh_token",
    refresh_token: refreshToken,
    client_id: OAUTH_CLIENT_ID,
  });
}
