export const ELEMENTARY_CHARGE_C = 1.6e-19;
export const COULOMB_K = 9e9;
export const EXERCISE_1_10_CHARGE_MICRO_C = 20;

export type IonKind = "neutral" | "cation" | "anion";

export type IonChargeResult = {
  protons: number;
  electrons: number;
  diff: number;
  chargeCoulombs: number;
  chargeScaled1e19: number;
  kind: IonKind;
  label: string;
};

export function calculateIonCharge(protons: number, electrons: number): IonChargeResult {
  if (!Number.isInteger(protons) || protons < 0) {
    throw new RangeError("מספר הפרוטונים חייב להיות מספר שלם אי-שלילי");
  }
  if (!Number.isInteger(electrons) || electrons < 0) {
    throw new RangeError("מספר האלקטרונים חייב להיות מספר שלם אי-שלילי");
  }

  const diff = protons - electrons;
  const chargeScaled1e19 = Number((diff * 1.6).toFixed(1));
  const chargeCoulombs = diff * ELEMENTARY_CHARGE_C;

  if (diff > 0) {
    return {
      protons,
      electrons,
      diff,
      chargeCoulombs,
      chargeScaled1e19,
      kind: "cation",
      label: `קטיון — יון חיובי (חוסר של ${diff} אלקטרונים)`,
    };
  }

  if (diff < 0) {
    return {
      protons,
      electrons,
      diff,
      chargeCoulombs,
      chargeScaled1e19,
      kind: "anion",
      label: `אניון — יון שלילי (עודף של ${Math.abs(diff)} אלקטרונים)`,
    };
  }

  return {
    protons,
    electrons,
    diff: 0,
    chargeCoulombs: 0,
    chargeScaled1e19: 0,
    kind: "neutral",
    label: "אטום נייטרלי (מאוזן)",
  };
}

export type CoulombInteraction = "none" | "attraction" | "repulsion";

export type CoulombForceResult = {
  q1MicroC: number;
  q2MicroC: number;
  distanceM: number;
  forceNewtons: number;
  interaction: CoulombInteraction;
  label: string;
};

export function calculateCoulombForce(
  q1MicroC: number,
  q2MicroC: number,
  distanceM: number,
): CoulombForceResult {
  if (!Number.isFinite(q1MicroC) || !Number.isFinite(q2MicroC)) {
    throw new RangeError("ערכי המטען חייבים להיות מספרים סופיים");
  }
  if (!Number.isFinite(distanceM) || distanceM <= 0) {
    throw new RangeError("המרחק חייב להיות גדול מאפס");
  }

  const forceNewtons =
    (COULOMB_K * Math.abs(q1MicroC) * 1e-6 * Math.abs(q2MicroC) * 1e-6) /
    (distanceM * distanceM);

  if (q1MicroC === 0 || q2MicroC === 0) {
    return {
      q1MicroC,
      q2MicroC,
      distanceM,
      forceNewtons: 0,
      interaction: "none",
      label: "אין כוח חשמלי (אחד המטענים אפס)",
    };
  }

  if (q1MicroC * q2MicroC < 0) {
    return {
      q1MicroC,
      q2MicroC,
      distanceM,
      forceNewtons,
      interaction: "attraction",
      label: "כוח משיכה (סימנים מנוגדים)",
    };
  }

  return {
    q1MicroC,
    q2MicroC,
    distanceM,
    forceNewtons,
    interaction: "repulsion",
    label: "כוח דחייה (סימנים זהים)",
  };
}

export type FieldPointId = "A" | "B" | "G" | "D" | "H";

export type FieldPointSpec = {
  id: FieldPointId;
  distanceM: number;
  dirPos: string;
  dirNeg: string;
  dx: number;
  dy: number;
  arrowLen: number;
};

export const EXERCISE_1_10_POINTS: Record<FieldPointId, FieldPointSpec> = {
  A: { id: "A", distanceM: 10, dirPos: "שמאלה (החוצה מ-X)", dirNeg: "ימינה (פנימה אל X)", dx: -1, dy: 0, arrowLen: 26 },
  B: { id: "B", distanceM: 5, dirPos: "למעלה (החוצה מ-X)", dirNeg: "למטה (פנימה אל X)", dx: 0, dy: -1, arrowLen: 38 },
  G: { id: "G", distanceM: 10, dirPos: "ימינה (החוצה מ-X)", dirNeg: "שמאלה (פנימה אל X)", dx: 1, dy: 0, arrowLen: 26 },
  D: { id: "D", distanceM: 15, dirPos: "ימינה (החוצה מ-X)", dirNeg: "שמאלה (פנימה אל X)", dx: 1, dy: 0, arrowLen: 18 },
  H: { id: "H", distanceM: 5, dirPos: "למטה (החוצה מ-X)", dirNeg: "למעלה (פנימה אל X)", dx: 0, dy: 1, arrowLen: 38 },
};

export const FIELD_POINT_IDS: FieldPointId[] = ["A", "B", "G", "D", "H"];

export type ElectricFieldPointResult = {
  pointId: FieldPointId;
  distanceM: number;
  magnitudeNPerC: number;
  formattedMagnitude: string;
  directionLabel: string;
};

export function calculatePointElectricField(chargeMicroC: number, distanceM: number): number {
  if (!Number.isFinite(chargeMicroC)) {
    throw new RangeError("ערך המטען חייב להיות מספר סופי");
  }
  if (!Number.isFinite(distanceM) || distanceM <= 0) {
    throw new RangeError("המרחק חייב להיות גדול מאפס");
  }
  return (COULOMB_K * Math.abs(chargeMicroC) * 1e-6) / (distanceM * distanceM);
}

export function getExercise10PointResult(
  pointId: FieldPointId,
  sign: 1 | -1,
): ElectricFieldPointResult {
  const spec = EXERCISE_1_10_POINTS[pointId];
  const magnitudeNPerC = Math.round(
    calculatePointElectricField(EXERCISE_1_10_CHARGE_MICRO_C, spec.distanceM),
  );
  return {
    pointId,
    distanceM: spec.distanceM,
    magnitudeNPerC,
    formattedMagnitude: magnitudeNPerC.toLocaleString("en-US"),
    directionLabel: sign > 0 ? spec.dirPos : spec.dirNeg,
  };
}

export const QUIZ_CORRECT_ANSWERS: Record<string, number> = {
  q1: 0,
  q2: 0,
  q3: 0,
  q4: 0,
  q5: 0,
  q6: 0,
  q7: 0,
  q8: 0,
  q9: 0,
  q10: 0,
};

export type QuizScoreSummary = {
  score: number;
  answeredCount: number;
  total: number;
  percentage: number;
};

export function scoreChargesFieldsQuiz(answers: Record<string, number>): QuizScoreSummary {
  const keys = Object.keys(QUIZ_CORRECT_ANSWERS);
  let score = 0;
  let answeredCount = 0;

  for (const key of keys) {
    if (answers[key] !== undefined) {
      answeredCount++;
      if (answers[key] === QUIZ_CORRECT_ANSWERS[key]) {
        score++;
      }
    }
  }

  return {
    score,
    answeredCount,
    total: keys.length,
    percentage: Math.round((score / keys.length) * 100),
  };
}
