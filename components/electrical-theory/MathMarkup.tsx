"use client";

import type { ReactNode } from "react";
import styles from "../ChargesFieldsTutor.module.css";

export function MathLtr({ children }: { children: ReactNode }) {
  return (
    <span className={styles.mathLtr} dir="ltr">
      {children}
    </span>
  );
}

export function MathInline({ children }: { children: ReactNode }) {
  return (
    <span className={styles.mathInline} dir="ltr">
      {children}
    </span>
  );
}

export function Frac({ num, den }: { num: ReactNode; den: ReactNode }) {
  return (
    <span className={styles.frac}>
      <span className={styles.fracNum}>{num}</span>
      <span className={styles.fracDen}>{den}</span>
    </span>
  );
}

export function Sqrt({ children }: { children: ReactNode }) {
  return (
    <span className={styles.sqrtWrap}>
      <span className={styles.sqrtSign}>√</span>
      <span className={styles.sqrtBody}>{children}</span>
    </span>
  );
}
