import { StateStorage } from "zustand/middleware";

const noopStorage: StateStorage = {
  getItem: () => null,
  setItem: () => undefined,
  removeItem: () => undefined,
};

export function getBrowserStorage(type: "local" | "session"): StateStorage {
  if (typeof window === "undefined") {
    return noopStorage;
  }

  return type === "local" ? window.localStorage : window.sessionStorage;
}
