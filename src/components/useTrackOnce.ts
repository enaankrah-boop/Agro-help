"use client";

import { useEffect, useRef } from "react";
import { useApp, type EventType } from "@/lib/store";

/** Fires one event when `key` changes (and only once per key). */
export function useTrackOnce(
  key: string | null,
  type: EventType,
  enterpriseId?: string,
  payload?: () => Record<string, unknown>,
) {
  const { track, hydrated } = useApp();
  const sent = useRef<string | null>(null);
  useEffect(() => {
    if (!hydrated || !key || sent.current === key) return;
    sent.current = key;
    track(type, enterpriseId, payload?.());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, hydrated]);
}
