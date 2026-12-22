/* =========================================================================
   HEBREW ELECTRICAL VOICE READER (Web Speech API TTS)
   Normalizes electrical symbols & units so Hebrew speech synthesis reads
   formulas, questions, and flashcards naturally for hands-free study.
   ========================================================================= */

export function normalizeTextForHebrewSpeech(raw: string): string {
  return raw
    .replace(/µF/g, " מיקרו פאראד ")
    .replace(/µC/g, " מיקרו קולון ")
    .replace(/µA/g, " מיקרו אמפר ")
    .replace(/mA/g, " מילי אמפר ")
    .replace(/MΩ/g, " מגה אוהם ")
    .replace(/kΩ/g, " קילו אוהם ")
    .replace(/Ω/g, " אוהם ")
    .replace(/kW/g, " קילו ואט ")
    .replace(/kVAr/g, " קילו ואר ")
    .replace(/kVA/g, " קילו וולט אמפר ")
    .replace(/kA/g, " קילו אמפר ")
    .replace(/ΔU%/g, " מפל מתח באחוזים ")
    .replace(/ΔU/g, " מפל מתח ")
    .replace(/cos\s*φ/gi, " קוסינוס פי ")
    .replace(/tan\s*φ/gi, " טנגנס פי ")
    .replace(/Y\/Δ/g, " כוכב משולש ")
    .replace(/3~/g, " תלת פאזי ")
    .replace(/1~/g, " חד פאזי ")
    .replace(/mm²/g, " מילימטר רבוע ")
    .replace(/×/g, " כפול ")
    .replace(/≤/g, " קטן או שווה ל ")
    .replace(/≥/g, " גדול או שווה ל ")
    .replace(/√3/g, " שורש שלוש ")
    .replace(/→|←/g, ", ")
    .replace(/\s+/g, " ")
    .trim();
}

export function isSpeechSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";
}

export function stopHebrewSpeech(): void {
  if (!isSpeechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // ignore speech cancellation errors
  }
}

export function speakHebrewText(
  text: string,
  options?: { rate?: number; onEnd?: () => void; onError?: () => void },
): boolean {
  if (!isSpeechSupported()) return false;
  try {
    window.speechSynthesis.cancel();
    const cleaned = normalizeTextForHebrewSpeech(text);
    if (!cleaned) return false;
    const utterance = new SpeechSynthesisUtterance(cleaned);
    utterance.lang = "he-IL";
    utterance.rate = options?.rate ?? 1.0;

    const voices = window.speechSynthesis.getVoices();
    const heVoice = voices.find((v) => v.lang.toLowerCase().startsWith("he"));
    if (heVoice) utterance.voice = heVoice;

    utterance.onend = () => options?.onEnd?.();
    utterance.onerror = () => options?.onError?.();
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    options?.onError?.();
    return false;
  }
}
