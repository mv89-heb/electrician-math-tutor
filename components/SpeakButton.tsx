"use client";

import { useEffect, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { speakHebrewText, stopHebrewSpeech } from "../lib/speech-tts";

export function SpeakButton({
  text,
  label = "הקרא בקול",
  compact = false,
}: {
  text: string;
  label?: string;
  compact?: boolean;
}) {
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    return () => {
      stopHebrewSpeech();
    };
  }, [text]);

  const handleToggle = () => {
    if (speaking) {
      stopHebrewSpeech();
      setSpeaking(false);
      return;
    }
    const ok = speakHebrewText(text, {
      rate: 1.0,
      onEnd: () => setSpeaking(false),
      onError: () => setSpeaking(false),
    });
    if (ok) setSpeaking(true);
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-pressed={speaking}
      aria-label={speaking ? "עצור הקראה קולית" : label}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 5,
        padding: compact ? "4px 10px" : "6px 12px",
        borderRadius: 9,
        border: speaking ? "1.5px solid #0284c7" : "1px solid #cbd5e1",
        background: speaking ? "#0284c7" : "#f8fafc",
        color: speaking ? "#ffffff" : "#0369a1",
        fontWeight: 800,
        fontSize: compact ? "0.78rem" : "0.84rem",
        cursor: "pointer",
      }}
    >
      {speaking ? <VolumeX size={14} /> : <Volume2 size={14} />}
      <span>{speaking ? "עצור הקראה" : label}</span>
    </button>
  );
}
