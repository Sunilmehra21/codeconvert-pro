import type { AppSettings, HistoryItem } from "./types";

const SETTINGS_KEY = "ccpro.settings.v1";
const HISTORY_KEY = "ccpro.history.v1";
const MAX_HISTORY = 50;

const DEFAULT_SETTINGS: AppSettings = {
  providers: [],
  activeProviderId: null,
  temperature: 0.2,
};

export function loadSettings(): AppSettings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      providers: parsed.providers ?? [],
      activeProviderId: parsed.activeProviderId ?? null,
      temperature:
        typeof parsed.temperature === "number" ? parsed.temperature : 0.2,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

/** Mirror settings to a local server-side file so they survive browser data clears. */
async function syncToServer(settings: AppSettings): Promise<void> {
  try {
    await fetch("/api/config", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ settings }),
    });
  } catch {
    /* server may be down; localStorage copy still holds them */
  }
}

let syncTimer: ReturnType<typeof setTimeout> | null = null;

export function saveSettings(settings: AppSettings): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    /* ignore quota errors */
  }
  if (syncTimer) clearTimeout(syncTimer);
  syncTimer = setTimeout(() => void syncToServer(settings), 800);
}

/** Pull settings from the server file — used on startup when localStorage is empty. */
export async function loadServerSettings(): Promise<AppSettings | null> {
  try {
    const res = await fetch("/api/config");
    const data = await res.json();
    if (!data.settings) return null;
    const s = data.settings as Partial<AppSettings>;
    if (!Array.isArray(s.providers)) return null;
    return {
      providers: s.providers,
      activeProviderId: s.activeProviderId ?? null,
      temperature:
        typeof s.temperature === "number" ? s.temperature : 0.2,
    };
  } catch {
    return null;
  }
}

export function loadHistory(): HistoryItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as HistoryItem[]) : [];
  } catch {
    return [];
  }
}

export function saveHistory(items: HistoryItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      HISTORY_KEY,
      JSON.stringify(items.slice(0, MAX_HISTORY)),
    );
  } catch {
    /* ignore */
  }
}
