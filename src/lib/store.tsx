"use client";

/**
 * App state. Spec Section 6 (privacy):
 *  - consent "remember" → saved in localStorage on this phone until deleted
 *  - consent "session" (or none) → sessionStorage, gone when the tab closes
 *  - consent "remember" → ALSO saved to Postgres through /api/me/sync, so the
 *    farmer's details survive a cleared phone browser. "Just this chat" never
 *    touches the server.
 * The app keeps working if the server is down or not set up: it just saves locally.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { Confidence, FarmProfile } from "./types";

export type Consent = "remember" | "session" | null;

export interface SavedPlan {
  id: string;
  savedAt: string;
  confidence: Confidence;
}

export interface CheckIn {
  progress?: string;
  useful?: string;
  notes: string[];
  at: string;
}

export interface AppState {
  lang: "en" | "tw";
  consent: Consent;
  detailed: boolean;
  profile: FarmProfile | null;
  plans: SavedPlan[];
  steps: Record<string, boolean[]>;
  checkIns: Record<string, CheckIn>;
}

const KEY = "agrohelp:v1";

const initial: AppState = {
  lang: "en",
  consent: null,
  detailed: false,
  profile: null,
  plans: [],
  steps: {},
  checkIns: {},
};

function load(): AppState {
  if (typeof window === "undefined") return initial;
  try {
    const raw = window.localStorage.getItem(KEY) ?? window.sessionStorage.getItem(KEY);
    return raw ? { ...initial, ...(JSON.parse(raw) as Partial<AppState>) } : initial;
  } catch {
    return initial;
  }
}

function save(state: AppState) {
  try {
    const raw = JSON.stringify(state);
    if (state.consent === "remember") {
      window.localStorage.setItem(KEY, raw);
      window.sessionStorage.removeItem(KEY);
    } else {
      window.sessionStorage.setItem(KEY, raw);
      window.localStorage.removeItem(KEY);
    }
  } catch {
    /* storage can be full or blocked; the app still works for this visit */
  }
}

export type EventType =
  | "intake_started"
  | "intake_completed"
  | "recommendations_shown"
  | "option_viewed"
  | "plan_saved"
  | "expert_opened"
  | "check_in_saved";

interface Ctx {
  state: AppState;
  hydrated: boolean;
  update: (patch: Partial<AppState> | ((s: AppState) => Partial<AppState>)) => void;
  /** Deletes on this phone and on the server. Resolves false if the server delete failed. */
  deleteAll: () => Promise<boolean>;
  /** Logs a step for the success measures. Does nothing unless the farmer chose "Yes, remember". */
  track: (type: EventType, enterpriseId?: string, payload?: Record<string, unknown>) => void;
}

function syncBody(s: AppState) {
  return {
    lang: s.lang,
    detailed: s.detailed,
    profile: s.profile,
    plans: s.plans,
    steps: s.steps,
    checkIns: s.checkIns,
  };
}

const AppContext = createContext<Ctx | null>(null);

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(initial);
  const [hydrated, setHydrated] = useState(false);
  /** Resolves when the latest server save has finished, so events never arrive before the farmer exists. */
  const pending = useRef<Promise<void>>(Promise.resolve());
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const consentRef = useRef<Consent>(null);

  useEffect(() => {
    const local = load();
    setState(local);
    if (local.consent !== "remember") {
      setHydrated(true);
      return;
    }
    // Returning farmer who chose "remember": the server copy wins where it has data.
    fetch("/api/me", { credentials: "same-origin" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { state: Partial<AppState> | null } | null) => {
        const remote = data?.state;
        if (remote) setState((s) => ({ ...s, ...remote, profile: remote.profile ?? s.profile }));
      })
      .catch(() => {})
      .finally(() => setHydrated(true));
  }, []);

  useEffect(() => {
    consentRef.current = state.consent;
    if (!hydrated) return;
    save(state);
    if (state.consent !== "remember") return;
    // Debounce: wait until the farmer stops tapping, then save once.
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const body = JSON.stringify(syncBody(state));
      pending.current = pending.current
        .then(() =>
          fetch("/api/me/sync", { method: "POST", headers: { "content-type": "application/json" }, body, keepalive: true }),
        )
        .then(() => undefined)
        .catch(() => undefined);
    }, 600);
  }, [state, hydrated]);

  const track = useCallback<Ctx["track"]>((type, enterpriseId, payload) => {
    if (consentRef.current !== "remember") return;
    // Wait for any pending save so the farmer row exists, then send.
    setTimeout(() => {
      pending.current = pending.current
        .then(() =>
          fetch("/api/events", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ type, enterpriseId, payload }),
            keepalive: true,
          }),
        )
        .then(() => undefined)
        .catch(() => undefined);
    }, 700);
  }, []);

  const update = useCallback<Ctx["update"]>((patch) => {
    setState((s) => ({ ...s, ...(typeof patch === "function" ? patch(s) : patch) }));
  }, []);

  const deleteAll = useCallback(async () => {
    if (timer.current) clearTimeout(timer.current);
    await pending.current;
    let serverOk = true;
    try {
      const r = await fetch("/api/me", { method: "DELETE" });
      // 503 = backend not set up, so nothing was ever stored on a server.
      serverOk = r.ok || r.status === 503;
    } catch {
      serverOk = false;
    }
    if (!serverOk) return false;
    try {
      window.localStorage.removeItem(KEY);
      window.sessionStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
    consentRef.current = null;
    setState(initial);
    return true;
  }, []);

  const value = useMemo(
    () => ({ state, hydrated, update, deleteAll, track }),
    [state, hydrated, update, deleteAll, track],
  );
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): Ctx {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppStoreProvider");
  return ctx;
}
