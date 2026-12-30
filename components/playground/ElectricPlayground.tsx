"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  ELECTRIC_CHARACTERS,
  EMPTY_PLAYGROUND_PROGRESS,
  evaluateBessMission,
  evaluateCosPhiMission,
  evaluateHeatMission,
  evaluateOhmMission,
  parsePlaygroundProgress,
  PLAYGROUND_EVENT,
  PLAYGROUND_MISSIONS,
  PLAYGROUND_STORAGE_KEY,
  type CharacterId,
  type MissionId,
  type PlaygroundProgress,
} from "../../lib/electric-playground";
import { PlaygroundCanvas } from "./PlaygroundCanvas";
import styles from "./ElectricPlayground.module.css";

let cachedRaw: string | null | undefined;
let cachedParsed: PlaygroundProgress = EMPTY_PLAYGROUND_PROGRESS;

function getPlaygroundSnapshot(): PlaygroundProgress {
  try {
    const raw = window.localStorage.getItem(PLAYGROUND_STORAGE_KEY);
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      cachedParsed = parsePlaygroundProgress(raw);
    }
    return cachedParsed;
  } catch {
    return EMPTY_PLAYGROUND_PROGRESS;
  }
}

function subscribePlayground(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener(PLAYGROUND_EVENT, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(PLAYGROUND_EVENT, listener);
  };
}

function savePlaygroundProgress(updater: (prev: PlaygroundProgress) => PlaygroundProgress) {
  try {
    const next = updater(getPlaygroundSnapshot());
    window.localStorage.setItem(PLAYGROUND_STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(PLAYGROUND_EVENT));
  } catch {
    // Ignore storage errors
  }
}

export function ElectricPlayground() {
  const progress = useSyncExternalStore(
    subscribePlayground,
    getPlaygroundSnapshot,
    () => EMPTY_PLAYGROUND_PROGRESS,
  );

  const [selectedChar, setSelectedChar] = useState<CharacterId>("volt");
  const [activeMissionId, setActiveMissionId] = useState<MissionId>("ohm-bulb");

  // Mission 1: Ohm Bulb
  const [ohmVoltage, setOhmVoltage] = useState(12);
  const [ohmResistance, setOhmResistance] = useState(12);

  // Mission 2: Heat Cable
  const [heatCurrent, setHeatCurrent] = useState(20);
  const [heatArea, setHeatArea] = useState(1.5);

  // Mission 3: RCD Shower
  const [rcdLeakMa, setRcdLeakMa] = useState(10);
  const [rcdFixed, setRcdFixed] = useState(false);

  // Mission 4: Beer cosPhi
  const [beerCapKvar, setBeerCapKvar] = useState(0);

  // Mission 5: Star-Delta Motor
  const [motorMode, setMotorMode] = useState<"off" | "star" | "delta">("off");
  const [motorSpeedPct, setMotorSpeedPct] = useState(0);
  const [motorTripped, setMotorTripped] = useState(false);
  const [motorReachedDeltaWin, setMotorReachedDeltaWin] = useState(false);

  // Mission 6: BESS Battery
  const [bessCRate, setBessCRate] = useState(1);

  // Bridge Quiz Picks
  const [bridgePicks, setBridgePicks] = useState<Partial<Record<MissionId, number>>>({});

  const activeMission = useMemo(
    () => PLAYGROUND_MISSIONS.find((m) => m.id === activeMissionId) ?? PLAYGROUND_MISSIONS[0],
    [activeMissionId],
  );
  const activeCharObj = useMemo(
    () => ELECTRIC_CHARACTERS.find((c) => c.id === selectedChar) ?? ELECTRIC_CHARACTERS[0],
    [selectedChar],
  );

  const ohmEval = evaluateOhmMission(ohmVoltage, ohmResistance);
  const heatEval = evaluateHeatMission(heatCurrent, heatArea);
  const cosPhiEval = evaluateCosPhiMission(60, beerCapKvar);
  const bessEval = evaluateBessMission(100, bessCRate);
  const rcdTripped = rcdLeakMa >= 30;

  // Star-Delta smooth ramp animation
  useEffect(() => {
    if (activeMissionId !== "star-delta-motor" || motorTripped) return;
    if (motorMode === "off") return;
    const id = window.setInterval(() => {
      setMotorSpeedPct((prev) => {
        const target = motorMode === "star" ? 82 : 100;
        if (prev >= target) return target;
        return Math.min(target, prev + 8);
      });
    }, 220);
    return () => window.clearInterval(id);
  }, [activeMissionId, motorMode, motorTripped]);

  const currentMissionWon =
    (activeMissionId === "ohm-bulb" && ohmEval.status === "win") ||
    (activeMissionId === "heat-cable" && heatEval.safe) ||
    (activeMissionId === "rcd-shower" && rcdTripped && rcdFixed) ||
    (activeMissionId === "beer-cosphi" && cosPhiEval.win) ||
    (activeMissionId === "star-delta-motor" && motorReachedDeltaWin) ||
    (activeMissionId === "bess-battery" && bessEval.win);

  useEffect(() => {
    if (!currentMissionWon) return;
    if (progress.completedMissionIds.includes(activeMissionId)) return;
    savePlaygroundProgress((prev) => ({
      ...prev,
      completedMissionIds: [...new Set([...prev.completedMissionIds, activeMissionId])],
    }));
  }, [currentMissionWon, activeMissionId, progress.completedMissionIds]);

  function handleSelectMotorMode(next: "off" | "star" | "delta") {
    if (next === "off") {
      setMotorMode("off");
      setMotorSpeedPct(0);
      setMotorTripped(false);
      return;
    }
    if (next === "star") {
      setMotorTripped(false);
      setMotorMode("star");
      return;
    }
    // Switching to Delta!
    if (motorSpeedPct < 70) {
      setMotorTripped(true);
      setMotorMode("off");
      setMotorSpeedPct(0);
      return;
    }
    setMotorTripped(false);
    setMotorMode("delta");
    setMotorSpeedPct(100);
    setMotorReachedDeltaWin(true);
  }

  function handlePickBridge(optIdx: number) {
    setBridgePicks((prev) => ({ ...prev, [activeMissionId]: optIdx }));
    if (optIdx === activeMission.bridgeQuiz.correctIndex) {
      savePlaygroundProgress((prev) => ({
        ...prev,
        solvedBridgeIds: [...new Set([...prev.solvedBridgeIds, activeMissionId])],
      }));
    }
  }

  // Live Sparky reaction message
  let sparkyMsg = activeMission.sparkyIntroHe;
  if (activeMissionId === "ohm-bulb") {
    sparkyMsg = ohmEval.sparkyHe;
  } else if (activeMissionId === "heat-cable") {
    sparkyMsg = heatEval.sparkyHe;
  } else if (activeMissionId === "rcd-shower") {
    sparkyMsg = rcdFixed && rcdTripped
      ? "גיבור!! פחת 30mA קפץ תוך 40ms, הבנת למה Type A+6mA DC חובה ב-EV, והצלת חיים 🛡️🎉"
      : rcdTripped
        ? "וואו! ראית? ברגע שהזליגה עברה 30mA, פחת השומר שרק וניתק מיד! עכשיו לחץ על הפתרון הנכון למטה!"
        : `זליגה של ${rcdLeakMa}mA עדיין מתחת ל-30mA — נסה להעלות את הזליגה מעל 30mA כדי לראות את פחת השומר בפעולה!`;
  } else if (activeMissionId === "beer-cosphi") {
    sparkyMsg = cosPhiEval.sparkyHe;
  } else if (activeMissionId === "star-delta-motor") {
    sparkyMsg = motorTripped
      ? "בום! 💥 ניסית להניע ישר במשולש — הזרם קפץ פי 3 והמא״ז ניתק! נסה להתחיל בכוכב (Y) עד 80% ואז להעביר למשולש (Δ)!"
      : motorReachedDeltaWin
        ? "חלק כמו חמאה!! התחלת עדין בכוכב (Y), חיכית שיתפוס תאוצה, ועברת למשולש (Δ) לכוח מלא פי 3 ⚙️🎉"
        : motorMode === "star" && motorSpeedPct >= 70
          ? "מעולה! המנוע כבר ב-80% מהירות בשקט — עכשיו אפשר ללחוץ על משולש (Δ) ולתת גז מלא!"
          : "לחצו על \"התנע בכוכב (Y)\" (או נסו בכוונה \"משולש\" ותראו מה קורה למפסק 😉)";
  } else if (activeMissionId === "bess-battery") {
    sparkyMsg = bessEval.sparkyHe;
  }

  const totalStars = progress.completedMissionIds.length;
  const totalBridges = progress.solvedBridgeIds.length;
  const bridgePick = bridgePicks[activeMissionId];
  const bridgeSolved =
    bridgePick === activeMission.bridgeQuiz.correctIndex ||
    progress.solvedBridgeIds.includes(activeMissionId);

  const missionIndex = PLAYGROUND_MISSIONS.findIndex((m) => m.id === activeMissionId);
  const nextMission = PLAYGROUND_MISSIONS[(missionIndex + 1) % PLAYGROUND_MISSIONS.length];

  return (
    <main className={styles.page} dir="rtl">
      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <span className={styles.eyebrow}>🎮 תבין כמו ילד • תיבחן כמו מקצוען</span>
          <h1>מגרש המשחקים לחשמל — חבורת ספארקי</h1>
          <p>
            בלי טפסים מלחיצים ובלי פחד מטעויות! משחקים עם הדמויות החיות (וולט, אמפר, אוהם, קבל, סליל ופחת),
            פותרים 6 משימות קצרות — ומיד רואים איך השאלה הרשמית ממאגר 8.1 נהיית קלה בשנייה.
          </p>
        </div>
        <div className={styles.starBox}>
          <strong>⭐ {totalStars} / {PLAYGROUND_MISSIONS.length}</strong>
          <span>משימות הושלמו • 🎓 {totalBridges}/{PLAYGROUND_MISSIONS.length} גשרים למבחן</span>
        </div>
      </section>

      {/* MEET THE CAST */}
      <section className={styles.castCard} aria-label="הכירו את דמויות החשמל">
        <div className={styles.castHeader}>
          <h2>🎭 הכירו את החבורה (לחצו על כל דמות כדי לשמוע ממנה!)</h2>
        </div>
        <div className={styles.castGrid}>
          {ELECTRIC_CHARACTERS.map((char) => {
            const isSelected = selectedChar === char.id;
            return (
              <button
                key={char.id}
                type="button"
                className={styles.charCard}
                onClick={() => setSelectedChar(char.id)}
                style={{
                  background: char.bgSoft,
                  borderColor: isSelected ? char.color : "transparent",
                }}
                aria-pressed={isSelected}
              >
                <div className={styles.charTop}>
                  <span style={{ fontSize: "1.45rem" }}>{char.emoji}</span>
                  <span className={styles.charSymbol} style={{ background: char.color }} dir="ltr">
                    {char.symbol}
                  </span>
                </div>
                <strong>{char.nameHe} — {char.nicknameHe}</strong>
                <small>{char.catchphraseHe}</small>
              </button>
            );
          })}
        </div>
        <div className={styles.charSpeech}>
          <strong>{activeCharObj.emoji} {activeCharObj.nameHe} ({activeCharObj.symbol}):</strong>{" "}
          {activeCharObj.roleHe}
        </div>
      </section>

      {/* 6 MISSION SELECTOR TABS */}
      <nav className={styles.missionStrip} aria-label="בחירת משימה במגרש המשחקים">
        {PLAYGROUND_MISSIONS.map((m) => {
          const isActive = m.id === activeMissionId;
          const done = progress.completedMissionIds.includes(m.id);
          return (
            <button
              key={m.id}
              type="button"
              className={`${styles.missionTab} ${isActive ? styles.missionTabActive : ""}`}
              onClick={() => setActiveMissionId(m.id)}
              aria-current={isActive ? "page" : undefined}
            >
              <div className={styles.missionTabTop}>
                <span>משימה {m.order} {m.emoji}</span>
                <span>{done ? "⭐ הושלם!" : "לשחק ←"}</span>
              </div>
              <strong>{m.titleHe}</strong>
            </button>
          );
        })}
      </nav>

      {/* ACTIVE PLAYABLE STAGE */}
      <section className={styles.stageCard} aria-label={activeMission.titleHe}>
        <div className={styles.stageHead}>
          <h2>{activeMission.emoji} משימה {activeMission.order}: {activeMission.titleHe}</h2>
          <p className={styles.stageGoal}><strong>המטרה:</strong> {activeMission.goalHe}</p>
        </div>

        <PlaygroundCanvas
          missionId={activeMissionId}
          ohmVoltage={ohmVoltage}
          ohmResistance={ohmResistance}
          ohmStatus={ohmEval.status}
          heatCurrent={heatCurrent}
          heatArea={heatArea}
          heatWatts={heatEval.wattsLost}
          heatSafe={heatEval.safe}
          rcdLeakMa={rcdLeakMa}
          rcdTripped={rcdTripped}
          beerCapKvar={beerCapKvar}
          beerCosPhi={cosPhiEval.cosPhi}
          motorMode={motorMode}
          motorSpeedPct={motorSpeedPct}
          motorTripped={motorTripped}
          bessCRate={bessCRate}
          bessPowerKw={bessEval.powerKw}
          bessHours={bessEval.hours}
        />

        {/* WARM SPARKY SPEECH BUBBLE */}
        <div className={`${styles.sparkyBubble} ${currentMissionWon ? styles.sparkyBubbleWin : ""}`} role="status">
          <span className={styles.sparkyAvatar} aria-hidden="true">
            {currentMissionWon ? "🥳" : "⚡"}
          </span>
          <div>
            <strong>ספארקי: </strong>
            {sparkyMsg}
          </div>
        </div>

        {/* MISSION CONTROLS */}
        {activeMissionId === "ohm-bulb" && (
          <div className={styles.controlsGrid}>
            <div className={styles.controlBox}>
              <label>
                <span>💪 דחיפת וולט (U)</span>
                <span dir="ltr">{ohmVoltage} V</span>
              </label>
              <input
                type="range"
                min={6}
                max={48}
                step={2}
                value={ohmVoltage}
                onChange={(e) => setOhmVoltage(Number(e.target.value))}
              />
            </div>
            <div className={styles.controlBox}>
              <label>
                <span>🛑 חניקת אוהם (R)</span>
                <span dir="ltr">{ohmResistance} Ω</span>
              </label>
              <input
                type="range"
                min={4}
                max={24}
                step={1}
                value={ohmResistance}
                onChange={(e) => setOhmResistance(Number(e.target.value))}
              />
            </div>
          </div>
        )}

        {activeMissionId === "heat-cable" && (
          <div className={styles.controlsGrid}>
            <div className={styles.controlBox}>
              <label>
                <span>🏃 זרם אמפר בכבל (I)</span>
                <span dir="ltr">{heatCurrent} A</span>
              </label>
              <input
                type="range"
                min={6}
                max={32}
                step={2}
                value={heatCurrent}
                onChange={(e) => setHeatCurrent(Number(e.target.value))}
              />
            </div>
            <div className={styles.controlBox}>
              <label>
                <span>🔌 עובי הכבל (שטח חתך)</span>
                <span dir="ltr">{heatArea} mm²</span>
              </label>
              <div className={styles.btnRow}>
                {[1.5, 2.5, 4, 6, 10].map((a) => (
                  <button
                    key={a}
                    type="button"
                    className={`${styles.gameBtn} ${heatArea === a ? styles.gameBtnActive : ""}`}
                    onClick={() => setHeatArea(a)}
                  >
                    {a} mm²
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeMissionId === "rcd-shower" && (
          <div className={styles.controlsGrid}>
            <div className={styles.controlBox}>
              <label>
                <span>💧 כמות זליגת זרם לאדמה</span>
                <span dir="ltr">{rcdLeakMa} mA</span>
              </label>
              <input
                type="range"
                min={0}
                max={45}
                step={5}
                value={rcdLeakMa}
                onChange={(e) => setRcdLeakMa(Number(e.target.value))}
              />
            </div>
            <div className={styles.controlBox}>
              <label><span>🛡️ איזה הגנה מתקינים לבית/EV?</span></label>
              <div className={styles.btnRow}>
                <button
                  type="button"
                  className={`${styles.gameBtn} ${rcdFixed ? styles.gameBtnActive : ""}`}
                  onClick={() => setRcdFixed(true)}
                >
                  ✅ פחת 30mA (וב-EV: Type A + 6mA DC נפרד!)
                </button>
                <button
                  type="button"
                  className={styles.gameBtn}
                  onClick={() => setRcdFixed(false)}
                >
                  ❌ בלי פחת, מספיק מא״ז
                </button>
              </div>
            </div>
          </div>
        )}

        {activeMissionId === "beer-cosphi" && (
          <div className={styles.controlsGrid}>
            <div className={styles.controlBox}>
              <label>
                <span>🪣 כוח של קבל-דלי שמוריד את הקצף (Q_C)</span>
                <span dir="ltr">{beerCapKvar} kVAr</span>
              </label>
              <input
                type="range"
                min={0}
                max={70}
                step={5}
                value={beerCapKvar}
                onChange={(e) => setBeerCapKvar(Number(e.target.value))}
              />
            </div>
          </div>
        )}

        {activeMissionId === "star-delta-motor" && (
          <div className={styles.controlBox}>
            <label><span>🎛️ מתג התנעת המנוע הכבד</span></label>
            <div className={styles.btnRow}>
              <button
                type="button"
                className={`${styles.gameBtn} ${motorMode === "star" ? styles.gameBtnActive : ""}`}
                onClick={() => handleSelectMotorMode("star")}
              >
                ⭐ 1. התנע בעדינות בכוכב (Y)
              </button>
              <button
                type="button"
                className={`${styles.gameBtn} ${motorMode === "delta" ? styles.gameBtnActive : ""}`}
                onClick={() => handleSelectMotorMode("delta")}
              >
                🔺 2. העבר למשולש (Δ — כוח פי 3!)
              </button>
              <button
                type="button"
                className={styles.gameBtn}
                onClick={() => handleSelectMotorMode("off")}
              >
                ⏹️ עצור ואפס
              </button>
            </div>
          </div>
        )}

        {activeMissionId === "bess-battery" && (
          <div className={styles.controlsGrid}>
            <div className={styles.controlBox}>
              <label>
                <span>🔋 קצב פריקת הסוללה (C-rate)</span>
                <span dir="ltr">{bessCRate} C</span>
              </label>
              <input
                type="range"
                min={0.25}
                max={2}
                step={0.25}
                value={bessCRate}
                onChange={(e) => setBessCRate(Number(e.target.value))}
              />
            </div>
          </div>
        )}

        {/* REAL v8.1 EXAM BRIDGE */}
        <div className={styles.bridgeBox}>
          <h3>🎓 ועכשיו תראה כמה השאלה האמיתית במבחן הרישוי (מאגר 8.1) קלה!</h3>
          <p className={styles.bridgeQuestion}>{activeMission.bridgeQuiz.questionHe}</p>
          <div className={styles.bridgeOptions}>
            {activeMission.bridgeQuiz.options.map((opt, idx) => {
              const picked = bridgePick === idx;
              const isRight = idx === activeMission.bridgeQuiz.correctIndex;
              let cls = styles.bridgeOptBtn;
              if (picked && isRight) cls += ` ${styles.bridgeOptCorrect}`;
              else if (picked && !isRight) cls += ` ${styles.bridgeOptWrong}`;
              else if (bridgeSolved && isRight) cls += ` ${styles.bridgeOptCorrect}`;
              return (
                <button key={opt} type="button" className={cls} onClick={() => handlePickBridge(idx)}>
                  {opt}
                </button>
              );
            })}
          </div>
          {bridgePick !== undefined && (
            <div
              className={`${styles.sparkyBubble} ${
                bridgePick === activeMission.bridgeQuiz.correctIndex ? styles.sparkyBubbleWin : ""
              }`}
            >
              <span className={styles.sparkyAvatar}>
                {bridgePick === activeMission.bridgeQuiz.correctIndex ? "🏆" : "😉"}
              </span>
              <span>
                {bridgePick === activeMission.bridgeQuiz.correctIndex
                  ? activeMission.bridgeQuiz.sparkyWinHe
                  : activeMission.bridgeQuiz.sparkyNudgeHe}
              </span>
            </div>
          )}
        </div>

        <div className={styles.nextLinks}>
          <button
            type="button"
            className={styles.ctaLink}
            onClick={() => setActiveMissionId(nextMission.id)}
          >
            למשימה הבאה: {nextMission.emoji} {nextMission.titleHe} ←
          </button>
          <div className={styles.btnRow}>
            <Link href="/exam-prep?tab=formulas" className={styles.gameBtn} style={{ textDecoration: "none" }}>
              🧠 לדף השטיקים ומספרי הברזל
            </Link>
            <Link href="/electrical-theory" className={styles.gameBtn} style={{ textDecoration: "none" }}>
              ⚡ ללומדת תורת החשמל (9 פרקים)
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
