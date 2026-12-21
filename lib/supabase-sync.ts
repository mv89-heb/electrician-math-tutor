"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import {
  applySystemBackup,
  createSystemBackup,
  parseSystemBackupJson,
  type SystemBackupPayload,
} from "./system-backup";
import { notifyAllSystemProgressStores } from "./useSystemProgress";

let cachedClient: SupabaseClient | null = null;

export function isCloudSyncConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  );
}

export function getSupabaseBrowserClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  if (!cachedClient) {
    cachedClient = createClient(url, key, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    });
  }
  return cachedClient;
}

export type CloudSyncResult =
  | { ok: true; messageHe: string; updatedAt?: string }
  | { ok: false; messageHe: string };

export async function getCloudBackupTimestamp(): Promise<string | null> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return null;
  const { data: userData, error: userErr } = await supabase.auth.getUser();
  if (userErr || !userData.user) return null;
  const { data, error } = await supabase
    .from("sparky_user_backups")
    .select("updated_at")
    .eq("user_id", userData.user.id)
    .maybeSingle();
  if (error || !data || typeof data.updated_at !== "string") return null;
  return data.updated_at;
}

export async function pushProgressToCloud(): Promise<CloudSyncResult> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) {
    return { ok: false, messageHe: "סנכרון הענן אינו מוגדר בסביבה זו." };
  }
  const { data: userData, error: userErr } = await supabase.auth.getUser();
  if (userErr || !userData.user) {
    return { ok: false, messageHe: "יש להתחבר תחילה כדי לשמור לענן." };
  }
  const payload: SystemBackupPayload = createSystemBackup(window.localStorage);
  const nowIso = new Date().toISOString();
  const { error } = await supabase.from("sparky_user_backups").upsert(
    {
      user_id: userData.user.id,
      payload,
      updated_at: nowIso,
    },
    { onConflict: "user_id" },
  );
  if (error) {
    return { ok: false, messageHe: `שגיאה בשמירה לענן: ${error.message}` };
  }
  return {
    ok: true,
    messageHe: "✓ כל ההתקדמות שלך (9 פרקים, 4 צעדים, טעויות ומבחנים) נשמרה בענן!",
    updatedAt: nowIso,
  };
}

export async function pullProgressFromCloud(): Promise<CloudSyncResult> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) {
    return { ok: false, messageHe: "סנכרון הענן אינו מוגדר בסביבה זו." };
  }
  const { data: userData, error: userErr } = await supabase.auth.getUser();
  if (userErr || !userData.user) {
    return { ok: false, messageHe: "יש להתחבר תחילה כדי למשוך נתונים מהענן." };
  }
  const { data, error } = await supabase
    .from("sparky_user_backups")
    .select("payload, updated_at")
    .eq("user_id", userData.user.id)
    .maybeSingle();

  if (error) {
    return { ok: false, messageHe: `שגיאה במשיכה מהענן: ${error.message}` };
  }
  if (!data || !data.payload) {
    return {
      ok: false,
      messageHe: "עדיין אין גיבוי שמור בענן עבור החשבון הזה — לחץ קודם על 'שמור לענן'.",
    };
  }
  const parsed = parseSystemBackupJson(JSON.stringify(data.payload));
  if (!parsed.ok) {
    return { ok: false, messageHe: parsed.error };
  }
  applySystemBackup(window.localStorage, parsed.payload);
  notifyAllSystemProgressStores();
  return {
    ok: true,
    messageHe: "✓ כל ההתקדמות נמשכה מהענן ועודכנה במכשיר הזה!",
    updatedAt: typeof data.updated_at === "string" ? data.updated_at : undefined,
  };
}
