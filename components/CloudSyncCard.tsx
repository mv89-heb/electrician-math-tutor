"use client";

import { useEffect, useState } from "react";
import { Cloud, CloudDownload, CloudUpload, LogIn, LogOut, UserPlus } from "lucide-react";
import {
  getCloudBackupTimestamp,
  getSupabaseBrowserClient,
  isCloudAutoSyncEnabled,
  isCloudSyncConfigured,
  pullProgressFromCloud,
  pushProgressToCloud,
  sendPasswordResetEmail,
  setCloudAutoSyncEnabled,
} from "../lib/supabase-sync";

function formatSyncTimeHe(iso: string): string {
  try {
    return new Intl.DateTimeFormat("he-IL", {
      dateStyle: "short",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function CloudSyncCard() {
  const configured = isCloudSyncConfigured();
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [authMode, setAuthMode] = useState<"signin" | "signup" | "reset">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [autoSync, setAutoSync] = useState<boolean>(() => isCloudAutoSyncEnabled());
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    let active = true;

    async function refreshUserAndMeta() {
      const { data } = await supabase!.auth.getUser();
      if (!active) return;
      const nextEmail = data.user?.email ?? null;
      setUserEmail(nextEmail);
      if (nextEmail) {
        const ts = await getCloudBackupTimestamp();
        if (active) setLastSyncedAt(ts);
      } else {
        setLastSyncedAt(null);
      }
    }

    void refreshUserAndMeta();

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      const nextEmail = session?.user?.email ?? null;
      setUserEmail(nextEmail);
      if (nextEmail) {
        void getCloudBackupTimestamp().then((ts) => {
          if (active) setLastSyncedAt(ts);
        });
      } else {
        setLastSyncedAt(null);
      }
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  async function handleAuthSubmit(e: React.FormEvent) {
    e.preventDefault();
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    setBusy(true);
    setStatus(null);
    try {
      if (authMode === "reset") {
        const res = await sendPasswordResetEmail(email);
        setStatus({ ok: res.ok, text: res.messageHe });
      } else if (authMode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
        });
        if (error) {
          setStatus({ ok: false, text: `שגיאה בהרשמה: ${error.message}` });
        } else if (data.session) {
          setStatus({ ok: true, text: "✓ נרשמת והתחברת בהצלחה! כעת אפשר לשמור ולסנכרן לענן." });
          setPassword("");
        } else {
          setStatus({
            ok: true,
            text: "✓ נשלח מייל אישור לכתובת שלך — אשר אותו ואז התחבר עם האימייל והסיסמה.",
          });
          setPassword("");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) {
          setStatus({ ok: false, text: `שגיאה בהתחברות: ${error.message}` });
        } else {
          setStatus({ ok: true, text: "✓ התחברת בהצלחה! לחץ על 'משוך מהענן' או 'שמור לענן'." });
          setPassword("");
        }
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleSignOut() {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    setBusy(true);
    await supabase.auth.signOut();
    setStatus({ ok: true, text: "התנתקת מהחשבון." });
    setBusy(false);
  }

  async function handlePush() {
    setBusy(true);
    const res = await pushProgressToCloud();
    if (res.ok && res.updatedAt) setLastSyncedAt(res.updatedAt);
    setStatus({ ok: res.ok, text: res.messageHe });
    setBusy(false);
  }

  async function handlePull() {
    setBusy(true);
    const res = await pullProgressFromCloud();
    if (res.ok && res.updatedAt) setLastSyncedAt(res.updatedAt);
    setStatus({ ok: res.ok, text: res.messageHe });
    setBusy(false);
  }

  if (!configured) {
    return null;
  }

  return (
    <section className="progressBackupCard" aria-label="סנכרון ענן בין טלפון למחשב (Supabase)">
      <div className="progressPanelTitle">
        <span className="progressMetricIcon">
          <Cloud size={20} />
        </span>
        <div>
          <h2>☁️ סנכרון בענן בין הטלפון למחשב (Supabase)</h2>
          <p>
            {userEmail
              ? `מחובר כ-${userEmail}${lastSyncedAt ? ` • גיבוי אחרון בענן: ${formatSyncTimeHe(lastSyncedAt)}` : " • טרם בוצע גיבוי בענן"}`
              : "התחבר עם אימייל וסיסמה כדי לשמור את כל ההתקדמות, דף המלכודות, רצף הלמידה ולוח הטעויות בענן."}
          </p>
        </div>
      </div>

      {!userEmail ? (
        <form onSubmit={handleAuthSubmit} style={{ display: "flex", flexDirection: "column", gap: 10, maxWidth: 460 }}>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              type="button"
              onClick={() => setAuthMode("signin")}
              style={{
                padding: "6px 12px",
                borderRadius: 10,
                border: "1px solid #cbd5e1",
                background: authMode === "signin" ? "#0284c7" : "transparent",
                color: authMode === "signin" ? "#ffffff" : "inherit",
                fontWeight: 800,
                cursor: "pointer",
              }}
            >
              <LogIn size={14} style={{ verticalAlign: "middle", marginLeft: 4 }} />
              התחברות
            </button>
            <button
              type="button"
              onClick={() => setAuthMode("signup")}
              style={{
                padding: "6px 12px",
                borderRadius: 10,
                border: "1px solid #cbd5e1",
                background: authMode === "signup" ? "#0284c7" : "transparent",
                color: authMode === "signup" ? "#ffffff" : "inherit",
                fontWeight: 800,
                cursor: "pointer",
              }}
            >
              <UserPlus size={14} style={{ verticalAlign: "middle", marginLeft: 4 }} />
              יצירת חשבון חדש
            </button>
            <button
              type="button"
              onClick={() => setAuthMode("reset")}
              style={{
                padding: "6px 12px",
                borderRadius: 10,
                border: "1px solid #cbd5e1",
                background: authMode === "reset" ? "#d97706" : "transparent",
                color: authMode === "reset" ? "#ffffff" : "inherit",
                fontWeight: 800,
                cursor: "pointer",
              }}
            >
              שכחתי סיסמה?
            </button>
          </div>

          <input
            type="email"
            required
            dir="ltr"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            aria-label="כתובת אימייל"
            style={{ padding: "10px 12px", borderRadius: 10, border: "1px solid #cbd5e1" }}
          />
          {authMode !== "reset" && (
            <input
              type="password"
              required
              minLength={6}
              dir="ltr"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="סיסמה (לפחות 6 תווים)"
              aria-label="סיסמה"
              style={{ padding: "10px 12px", borderRadius: 10, border: "1px solid #cbd5e1" }}
            />
          )}
          <button
            type="submit"
            disabled={busy}
            className="progressAction"
            style={{
              border: "none",
              cursor: "pointer",
              justifyContent: "center",
              background: "#0284c7",
              color: "#ffffff",
              padding: "10px 16px",
              borderRadius: 10,
            }}
          >
            {busy
              ? "מעבד…"
              : authMode === "reset"
                ? "שלח קישור לאיפוס סיסמה"
                : authMode === "signup"
                  ? "צור חשבון לסנכרון ענן"
                  : "התחבר לסנכרון ענן"}
          </button>
        </form>
      ) : (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
          <button
            type="button"
            disabled={busy}
            onClick={handlePush}
            className="progressAction"
            style={{ border: "none", cursor: "pointer" }}
          >
            <CloudUpload size={16} /> שמור התקדמות לענן
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={handlePull}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "9px 14px",
              borderRadius: 10,
              border: "1px solid #0284c7",
              background: "transparent",
              color: "#0284c7",
              fontWeight: 800,
              cursor: "pointer",
            }}
          >
            <CloudDownload size={16} /> משוך התקדמות מהענן
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={handleSignOut}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "9px 14px",
              borderRadius: 10,
              border: "1px solid #cbd5e1",
              background: "transparent",
              color: "inherit",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            <LogOut size={15} /> התנתק
          </button>

          <label
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              fontSize: "0.84rem",
              fontWeight: 800,
              marginRight: "auto",
              cursor: "pointer",
            }}
          >
            <input
              type="checkbox"
              checked={autoSync}
              onChange={(e) => {
                const next = e.target.checked;
                setAutoSync(next);
                setCloudAutoSyncEnabled(next);
              }}
              style={{ width: 16, height: 16, accentColor: "#0284c7" }}
            />
            ⚡ סנכרון אוטומטי ברקע
          </label>
        </div>
      )}

      {status && (
        <p
          style={{
            marginTop: 10,
            marginBottom: 0,
            fontSize: "0.88rem",
            fontWeight: 800,
            color: status.ok ? "#059669" : "#dc2626",
          }}
        >
          {status.text}
        </p>
      )}
    </section>
  );
}
