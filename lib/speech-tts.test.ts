import { describe, expect, it } from "vitest";
import { normalizeTextForHebrewSpeech } from "./speech-tts";

describe("hebrew electrical TTS normalizer", () => {
  it("converts electrical units and symbols into natural spoken Hebrew", () => {
    const out = normalizeTextForHebrewSpeech("בדיקת מגר ≥ 1.5 MΩ, פחת 30mA, cos φ = 0.9, ΔU% ≤ 3% ב-3~");
    expect(out).toContain("מגה אוהם");
    expect(out).toContain("מילי אמפר");
    expect(out).toContain("קוסינוס פי");
    expect(out).toContain("מפל מתח באחוזים");
    expect(out).toContain("תלת פאזי");
  });
});
