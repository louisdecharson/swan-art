import { createContext, useContext, useEffect, useMemo, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Lang, translate } from "./i18n";

export interface Palette {
  bg: string;
  card: string;
  text: string;
  muted: string;
  border: string;
  accent: string; // links / active tab
  accentSoft: string; // progress fill
  tabbarBg: string;
  btnBg: string;
  btnText: string;
  ok: string;
  okBg: string;
  wrong: string;
  wrongBg: string;
  chipOnBg: string;
  chipOnText: string;
  disabled: string;
  darkScrim: string; // translucent overlay for text over the Joconde background
}

export const lightPalette: Palette = {
  bg: "#f6f4ef",
  card: "#ffffff",
  text: "#1c1a17",
  muted: "#8a857c",
  border: "#e7e3da",
  accent: "#8a5a2a",
  accentSoft: "#b0783c",
  tabbarBg: "#fbfaf7",
  btnBg: "#1c1a17",
  btnText: "#ffffff",
  ok: "#3e7c4f",
  okBg: "#eaf3ec",
  wrong: "#b3472f",
  wrongBg: "#f8ebe8",
  chipOnBg: "#1c1a17",
  chipOnText: "#ffffff",
  disabled: "#c9c4b8",
  darkScrim: "rgba(246, 244, 239, 0.85)",
};

export const darkPalette: Palette = {
  bg: "#14120f",
  card: "#201d18",
  text: "#f0ece4",
  muted: "#a39d92",
  border: "#322d26",
  accent: "#d9a05f",
  accentSoft: "#c98a4b",
  tabbarBg: "#1a1713",
  btnBg: "#e8e2d6",
  btnText: "#1c1a17",
  ok: "#7fb98d",
  okBg: "#1f2c22",
  wrong: "#e08a72",
  wrongBg: "#33201c",
  chipOnBg: "#e8e2d6",
  chipOnText: "#1c1a17",
  disabled: "#4a453d",
  darkScrim: "rgba(20, 18, 15, 0.85)",
};

export interface Settings {
  lang: Lang;
  dark: boolean;
}

export interface Scores {
  round: { pct: number; score: number; total: number } | null;
  streak: { bestStreak: number } | null;
}

/** name -> painting ids */
export type Collections = Record<string, string[]>;

export const DEFAULT_COLLECTION = "Favorites";

interface AppState {
  ready: boolean;
  settings: Settings;
  setLang: (l: Lang) => void;
  setDark: (d: boolean) => void;
  theme: Palette;
  t: (key: string, vars?: Record<string, string | number>) => string;
  collections: Collections;
  collectionNames: string[];
  createCollection: (name: string) => boolean; // false if name taken/empty
  deleteCollection: (name: string) => void;
  addToCollection: (name: string, paintingId: string) => void;
  removeFromCollection: (name: string, paintingId: string) => void;
  collectionsOf: (paintingId: string) => string[];
  scores: Scores;
  recordResult: (mode: "round" | "streak", res: { pct: number; score: number; total: number; bestStreak: number }) => void;
}

const Ctx = createContext<AppState | null>(null);

const SETTINGS_KEY = "swan.settings.v1";
const COLLECTIONS_KEY = "swan.collections.v1";
const SCORES_KEY = "swan.scores.v1";

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [settings, setSettings] = useState<Settings>({ lang: "en", dark: false });
  const [collections, setCollections] = useState<Collections>({ [DEFAULT_COLLECTION]: [] });
  const [scores, setScores] = useState<Scores>({ round: null, streak: null });

  useEffect(() => {
    (async () => {
      try {
        const [s, c, sc] = await Promise.all([
          AsyncStorage.getItem(SETTINGS_KEY),
          AsyncStorage.getItem(COLLECTIONS_KEY),
          AsyncStorage.getItem(SCORES_KEY),
        ]);
        if (s) setSettings((prev) => ({ ...prev, ...JSON.parse(s) }));
        if (c) {
          const parsed = JSON.parse(c) as Collections;
          if (!parsed[DEFAULT_COLLECTION]) parsed[DEFAULT_COLLECTION] = [];
          setCollections(parsed);
        }
        if (sc) setScores((prev) => ({ ...prev, ...JSON.parse(sc) }));
      } catch {
        /* corrupted storage — start fresh */
      }
      setReady(true);
    })();
  }, []);

  useEffect(() => {
    if (ready) AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)).catch(() => {});
  }, [settings, ready]);

  useEffect(() => {
    if (ready) AsyncStorage.setItem(COLLECTIONS_KEY, JSON.stringify(collections)).catch(() => {});
  }, [collections, ready]);

  useEffect(() => {
    if (ready) AsyncStorage.setItem(SCORES_KEY, JSON.stringify(scores)).catch(() => {});
  }, [scores, ready]);

  const recordResult: AppState["recordResult"] = (mode, res) =>
    setScores((prev) => {
      if (mode === "round") {
        const cur = prev.round;
        if (cur && cur.pct >= res.pct) return prev;
        return { ...prev, round: { pct: res.pct, score: res.score, total: res.total } };
      }
      const cur = prev.streak;
      if (cur && cur.bestStreak >= res.bestStreak) return prev;
      return { ...prev, streak: { bestStreak: res.bestStreak } };
    });

  const theme = settings.dark ? darkPalette : lightPalette;
  const t = useMemo(() => (key: string, vars?: Record<string, string | number>) => translate(settings.lang, key, vars), [settings.lang]);

  const collectionNames = useMemo(() => Object.keys(collections).sort((a, b) => (a === DEFAULT_COLLECTION ? -1 : b === DEFAULT_COLLECTION ? 1 : a.localeCompare(b))), [collections]);

  const createCollection = (name: string) => {
    const clean = name.trim();
    if (!clean) return false;
    let ok = false;
    setCollections((prev) => {
      if (prev[clean]) return prev;
      ok = true;
      return { ...prev, [clean]: [] };
    });
    return ok;
  };

  const deleteCollection = (name: string) =>
    setCollections((prev) => {
      if (name === DEFAULT_COLLECTION) return prev; // Favorites can't be deleted
      const next = { ...prev };
      delete next[name];
      return next;
    });

  const addToCollection = (name: string, paintingId: string) =>
    setCollections((prev) => {
      const list = prev[name] ?? [];
      if (list.includes(paintingId)) return prev;
      return { ...prev, [name]: [...list, paintingId] };
    });

  const removeFromCollection = (name: string, paintingId: string) =>
    setCollections((prev) => ({ ...prev, [name]: (prev[name] ?? []).filter((id) => id !== paintingId) }));

  const collectionsOf = (paintingId: string) =>
    Object.entries(collections).filter(([, ids]) => ids.includes(paintingId)).map(([name]) => name);

  const value: AppState = {
    ready,
    settings,
    setLang: (lang) => setSettings((s) => ({ ...s, lang })),
    setDark: (dark) => setSettings((s) => ({ ...s, dark })),
    theme,
    t,
    collections,
    collectionNames,
    createCollection,
    deleteCollection,
    addToCollection,
    removeFromCollection,
    collectionsOf,
    scores,
    recordResult,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppState {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
