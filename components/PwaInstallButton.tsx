"use client";

import { useEffect, useState } from "react";
import { Smartphone } from "lucide-react";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export function PwaInstallButton() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setDeferredPrompt(null);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  async function handleInstall() {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === "accepted") {
      setInstalled(true);
    }
    setDeferredPrompt(null);
  }

  return (
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10 }}>
      {installed ? (
        <span style={{ fontWeight: 800, color: "#059669", fontSize: 13 }}>
          ✅ ספארקי מותקנת כאפליקציה במכשיר זה!
        </span>
      ) : deferredPrompt ? (
        <button type="button" className="progressBackupBtn primary" onClick={handleInstall}>
          <Smartphone size={16} /> התקן את ספארקי כאפליקציה (PWA)
        </button>
      ) : (
        <span style={{ fontSize: 13, color: "#64748b", fontWeight: 700 }}>
          📱 להתקנה בטלפון: באנדרואיד/Chrome לחץ בתפריט ״התקן אפליקציה״ · באייפון/Safari לחץ ״שתף ← הוסף למסך הבית״.
        </span>
      )}
    </div>
  );
}
