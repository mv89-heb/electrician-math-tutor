"use client";

import { useRef, useState, type ReactNode } from "react";
import styles from "./ExamPrepHub.module.css";

export function ZoomableCanvasBox({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [expanded, setExpanded] = useState(false);

  const toggleExpand = () => {
    const el = wrapRef.current;
    if (!expanded && el && typeof el.requestFullscreen === "function") {
      el.requestFullscreen().catch(() => setExpanded(true));
      return;
    }
    if (typeof document !== "undefined" && document.fullscreenElement) {
      document.exitFullscreen().catch(() => setExpanded(false));
      return;
    }
    setExpanded((v) => !v);
  };

  return (
    <div
      ref={wrapRef}
      className={`${styles.canvasWrap} ${expanded ? styles.canvasExpanded : ""}`}
    >
      <div className={styles.canvasToolbar}>
        <span>{label}</span>
        <button
          type="button"
          className={styles.canvasZoomBtn}
          onClick={toggleExpand}
          aria-label={expanded ? "סגור תצוגה מוגדלת" : "הגדל מעבדה למסך מלא"}
        >
          {expanded ? "✕ סגור הגדלה" : "⛶ הגדל"}
        </button>
      </div>
      {children}
    </div>
  );
}
