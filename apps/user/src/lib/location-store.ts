import { useSyncExternalStore } from "react";

const DISPLAY_LOCATION_KEY = "hovisu-display-location";
const DISPLAY_LOCATION_EVENT = "hovisu-display-location-change";

export interface DisplayLocation {
  label: string;
  city: string;
  postalCode?: string;
  isCurrent?: boolean;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const parseDisplayLocation = (raw: string | null): DisplayLocation | null => {
  if (raw === null || raw === "") {
    return null;
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (
      isRecord(parsed) &&
      typeof parsed.label === "string" &&
      typeof parsed.city === "string"
    ) {
      return {
        label: parsed.label,
        city: parsed.city,
        ...(typeof parsed.postalCode === "string" &&
        parsed.postalCode.trim() !== ""
          ? { postalCode: parsed.postalCode.trim() }
          : {}),
        isCurrent: parsed.isCurrent === true,
      };
    }
  } catch {
    return null;
  }
  return null;
};

const subscribeDisplayLocation = (onStoreChange: () => void) => {
  if (typeof window === "undefined") {
    return onStoreChange;
  }
  window.addEventListener(DISPLAY_LOCATION_EVENT, onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    window.removeEventListener(DISPLAY_LOCATION_EVENT, onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
};

const getDisplayLocationSnapshot = (): string | null => {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    return localStorage.getItem(DISPLAY_LOCATION_KEY);
  } catch {
    return null;
  }
};

const getServerDisplayLocationSnapshot = (): string | null => null;

export const writeStoredDisplayLocation = (loc: DisplayLocation | null) => {
  if (typeof window === "undefined") {
    return;
  }
  try {
    if (loc === null) {
      localStorage.removeItem(DISPLAY_LOCATION_KEY);
    } else {
      localStorage.setItem(DISPLAY_LOCATION_KEY, JSON.stringify(loc));
    }
    window.dispatchEvent(new Event(DISPLAY_LOCATION_EVENT));
  } catch {
    // Ignore storage quota / privacy mode failures.
  }
};

export function useDisplayLocation(): DisplayLocation | null {
  const raw = useSyncExternalStore(
    subscribeDisplayLocation,
    getDisplayLocationSnapshot,
    getServerDisplayLocationSnapshot,
  );
  return parseDisplayLocation(raw);
}
