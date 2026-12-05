import { accountStorageKey } from "./nova-account-storage";
import type { Theme } from "./types";

export const FAMILY_ACCESS_KEY = "nova-sen:family:v2";
export type ProfileAccess = {
  theme: Theme;
  font: number;
  spacing: boolean;
  motion: boolean;
  audio: boolean;
};

/** Main-site theme names (profile.theme) -> Studio html[data-theme] tokens. */
export function mapSiteTheme(theme: unknown): Theme | null {
  if (theme === "contrast") return "high-contrast";
  if (theme === "dark") return "dark";
  if (theme === "cream") return "low-sensory";
  if (theme === "white") return "default";
  return null;
}

/** Read preferences only. Never copy pupil IDs or other family data into Studio. */
export function parseProfileAccess(raw: string | null): ProfileAccess | null {
  try {
    const state = JSON.parse(raw || "null");
    if (state?.version !== 2 || !Array.isArray(state.profiles)) return null;
    const p = state.profiles.find((row: { id?: unknown } | null) => row?.id === state.active);
    if (!p) return null;
    const theme = mapSiteTheme(p.theme);
    // Follow the site theme whenever it is set (including cream). Other
    // display flags still apply when the family has opted in.
    if (
      p.accessVersion !== 1 &&
      !theme &&
      ![110, 125, 140].includes(p.font) &&
      !p.spacing &&
      !p.motion &&
      !p.audio
    ) return null;
    return {
      theme: theme ?? "default",
      font: [100, 110, 125, 140].includes(p.font) ? p.font : 100,
      spacing: p.spacing === true,
      motion: p.motion === true && !["calm", "focus"].includes(p.experience),
      audio: p.audio === true,
    };
  } catch {
    return null;
  }
}

export function isFamilyAccessKey(key: string | null): boolean {
  return key === null || (typeof key === "string" && key.startsWith(FAMILY_ACCESS_KEY));
}

/** Read the signed-in family's prefs. Works before NovaAccount is injected, by scanning same-origin keys. */
export function familyStorageRaw(): string | null {
  try {
    try {
      const keyed = window.localStorage.getItem(accountStorageKey(FAMILY_ACCESS_KEY));
      if (keyed) return keyed;
    } catch {
      /* NovaAccount may not be ready yet */
    }
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith(FAMILY_ACCESS_KEY)) {
        const v = window.localStorage.getItem(k);
        if (v) return v;
      }
    }
  } catch {
    /* private mode */
  }
  return null;
}

export function loadProfileAccess(): ProfileAccess | null {
  try { return parseProfileAccess(familyStorageRaw()); }
  catch { return null; }
}
