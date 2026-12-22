"use client";

import { useEffect, useRef } from "react";
import {
  getSupabaseBrowserClient,
  isCloudAutoSyncEnabled,
  isCloudSyncConfigured,
  pushProgressToCloud,
} from "../lib/supabase-sync";

const SYNC_TRIGGER_EVENTS = [
  "sparky-system-store-sync",
  "sparky-four-step-store-change",
  "sparky-error-analytics-change",
  "sparky-full-exam-50-history-change",
  "sparky-bookmarks-change",
  "sparky-exam-target-date-change",
] as const;

/**
 * Silent background auto-sync agent.
 * Debounces 5s after any local study progress mutation and uploads to Supabase
 * only when Supabase is configured, Auto-Sync is enabled, and a session is active.
 */
export function CloudAutoSyncAgent() {
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isCloudSyncConfigured()) return;

    const scheduleUpload = () => {
      if (!isCloudAutoSyncEnabled()) return;
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(async () => {
        timerRef.current = null;
        if (!isCloudAutoSyncEnabled()) return;
        const supabase = getSupabaseBrowserClient();
        if (!supabase) return;
        const { data } = await supabase.auth.getSession();
        if (!data.session) return;
        await pushProgressToCloud();
      }, 5000);
    };

    for (const evt of SYNC_TRIGGER_EVENTS) {
      window.addEventListener(evt, scheduleUpload);
    }
    return () => {
      for (const evt of SYNC_TRIGGER_EVENTS) {
        window.removeEventListener(evt, scheduleUpload);
      }
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  return null;
}
