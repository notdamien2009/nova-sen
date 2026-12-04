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

/** Read preferences only. Never copy pupil IDs or other family data into Studio. */
export function parseProfileAccess(raw: string | null): ProfileAccess | null {
  try {
    const state = JSON.parse(raw || "null");
    if (state?.version !== 2 || !Array.isArray(state.profiles)) return null;
    const p = state.profiles.find((row: { id?: unknown } | null) => row?.id === state.active);
    if (!p) return null;
    // Preserve legacy Studio preferences until the family opts into shared
    // settings, or has previously saved non-default display preferences.
    if (p.accessVersion !== 1 && !["white", "dark", "contrast"].includes(p.theme)
        && ![110, 125, 140].includes(p.font) && !p.spacing && !p.motion && !p.audio) return null;
    return {
      theme: p.theme === "contrast" ? "high-contrast" : p.theme === "dark" ? "dark" : p.theme === "cream" ? "low-sensory" : "default",
      font: [100, 110, 125, 140].includes(p.font) ? p.font : 100,
      spacing: p.spacing === true,
      motion: p.motion === true && !["calm", "focus"].includes(p.experience),
      audio: p.audio === true,
    };
  } catch {
    return null;
  }
}

export function loadProfileAccess(): ProfileAccess | null {
  try { return parseProfileAccess(window.localStorage.getItem(accountStorageKey(FAMILY_ACCESS_KEY))); }
  catch { return null; }
}
