/* =========================================================================
   ISRAELI SINGLE-LINE ELECTRICAL PANEL BUILDER ENGINE (בונה שרטוט חד-קווי ללוח)
   Calculates phase currents (L1/L2/L3), 3-phase imbalance, demand current,
   main breaker compliance (up to 3×80A Licensed Electrician scope), and
   Israeli Electricity Regulations safety checks (RCD, SPD, Boiler DP, EV DC).
   ========================================================================= */

export type SupplyTypeId = "1x25" | "1x40" | "3x25" | "3x40" | "3x63" | "3x80";
export type EarthingSystemId = "TN-C-S" | "TT";
export type PhaseAssignment = "L1" | "L2" | "L3" | "3~";

export type PanelSupplySpec = {
  id: SupplyTypeId;
  labelHe: string;
  phases: 1 | 3;
  mainInA: number;
  maxPowerKw: number;
  minFeederSectionMm2: number;
};

export const PANEL_SUPPLY_SPECS: readonly PanelSupplySpec[] = [
  { id: "1x25", labelHe: "חד-פאזי 1×25A (דירה קטנה)", phases: 1, mainInA: 25, maxPowerKw: 5.75, minFeederSectionMm2: 6 },
  { id: "1x40", labelHe: "חד-פאזי 1×40A (דירה מוגדלת)", phases: 1, mainInA: 40, maxPowerKw: 9.2, minFeederSectionMm2: 10 },
  { id: "3x25", labelHe: "תלת-פאזי 3×25A (סטנדרט דירתי)", phases: 3, mainInA: 25, maxPowerKw: 17.3, minFeederSectionMm2: 6 },
  { id: "3x40", labelHe: "תלת-פאזי 3×40A (בית פרטי + EV)", phases: 3, mainInA: 40, maxPowerKw: 27.7, minFeederSectionMm2: 10 },
  { id: "3x63", labelHe: "תלת-פאזי 3×63A (בית גדול / עסק)", phases: 3, mainInA: 63, maxPowerKw: 43.6, minFeederSectionMm2: 16 },
  { id: "3x80", labelHe: "תלת-פאזי 3×80A (מקסימום מוסמך)", phases: 3, mainInA: 80, maxPowerKw: 55.4, minFeederSectionMm2: 25 },
];

export type CircuitTemplateId =
  | "lighting"
  | "sockets"
  | "boiler"
  | "ac"
  | "kitchen-oven"
  | "induction-3p"
  | "ev-charger"
  | "motor-3p";

export type PanelCircuitItem = {
  uid: string;
  templateId: CircuitTemplateId;
  nameHe: string;
  breakerLabel: string;
  breakerInA: number;
  cableSpec: string;
  phases: 1 | 3;
  assignedPhase: PhaseAssignment;
  powerKw: number;
  cosPhi: number;
  requiresRcd30mA: boolean;
  requiresEvDcProtection?: boolean;
  requiresDoublePole?: boolean;
};

export type CircuitTemplate = Omit<PanelCircuitItem, "uid" | "assignedPhase">;

export const CIRCUIT_TEMPLATES: readonly CircuitTemplate[] = [
  {
    templateId: "lighting",
    nameHe: "מעגל תאורה",
    breakerLabel: "B10A",
    breakerInA: 10,
    cableSpec: "3×1.5 mm² Cu",
    phases: 1,
    powerKw: 1.2,
    cosPhi: 0.95,
    requiresRcd30mA: true,
  },
  {
    templateId: "sockets",
    nameHe: "שקעים כללי",
    breakerLabel: "C16A",
    breakerInA: 16,
    cableSpec: "3×2.5 mm² Cu",
    phases: 1,
    powerKw: 2.3,
    cosPhi: 0.95,
    requiresRcd30mA: true,
  },
  {
    templateId: "boiler",
    nameHe: "דוד חימום (DP)",
    breakerLabel: "C16A + DP",
    breakerInA: 16,
    cableSpec: "3×2.5 mm² Cu",
    phases: 1,
    powerKw: 2.5,
    cosPhi: 1.0,
    requiresRcd30mA: true,
    requiresDoublePole: true,
  },
  {
    templateId: "ac",
    nameHe: "מזגן עילי / מיני מרכזי",
    breakerLabel: "C16A",
    breakerInA: 16,
    cableSpec: "3×2.5 mm² Cu",
    phases: 1,
    powerKw: 2.4,
    cosPhi: 0.9,
    requiresRcd30mA: true,
  },
  {
    templateId: "kitchen-oven",
    nameHe: "תנור אפייה / מדיח",
    breakerLabel: "C16A",
    breakerInA: 16,
    cableSpec: "3×2.5 mm² Cu",
    phases: 1,
    powerKw: 3.0,
    cosPhi: 1.0,
    requiresRcd30mA: true,
  },
  {
    templateId: "induction-3p",
    nameHe: "כיריים אינדוקציה (3~)",
    breakerLabel: "3×C16A",
    breakerInA: 16,
    cableSpec: "5×2.5 mm² Cu",
    phases: 3,
    powerKw: 7.2,
    cosPhi: 0.98,
    requiresRcd30mA: true,
  },
  {
    templateId: "ev-charger",
    nameHe: "עמדת טעינה EV (11kW)",
    breakerLabel: "3×C16A + Type B",
    breakerInA: 16,
    cableSpec: "5×2.5 mm² XLPE",
    phases: 3,
    powerKw: 11.0,
    cosPhi: 0.99,
    requiresRcd30mA: true,
    requiresEvDcProtection: true,
  },
  {
    templateId: "motor-3p",
    nameHe: "מנוע / שקע כוח תלת-פאזי",
    breakerLabel: "3×C20A",
    breakerInA: 20,
    cableSpec: "5×4 mm² XLPE",
    phases: 3,
    powerKw: 9.0,
    cosPhi: 0.85,
    requiresRcd30mA: true,
  },
];

export type PanelDesignInput = {
  supplyId: SupplyTypeId;
  earthing: EarthingSystemId;
  includeSpd: boolean;
  includeMainRcd: boolean;
  demandFactor: number; // e.g. 0.7 for residential diversity
  circuits: readonly PanelCircuitItem[];
};

export type PanelValidationIssue = {
  severity: "error" | "warn" | "ok";
  textHe: string;
};

export type PanelEvaluationResult = {
  supply: PanelSupplySpec;
  totalConnectedKw: number;
  demandKw: number;
  phaseCurrentsA: { L1: number; L2: number; L3: number };
  maxPhaseCurrentA: number;
  imbalancePct: number;
  isWithinSupply: boolean;
  issues: PanelValidationIssue[];
};

export function createDefaultPanelCircuits(): PanelCircuitItem[] {
  const pick = (id: CircuitTemplateId, uid: string, assignedPhase: PhaseAssignment): PanelCircuitItem => {
    const tpl = CIRCUIT_TEMPLATES.find((t) => t.templateId === id) ?? CIRCUIT_TEMPLATES[0]!;
    return { ...tpl, uid, assignedPhase };
  };
  return [
    pick("lighting", "c-1", "L1"),
    pick("sockets", "c-2", "L2"),
    pick("boiler", "c-3", "L3"),
    pick("ac", "c-4", "L1"),
    pick("kitchen-oven", "c-5", "L2"),
    pick("ev-charger", "c-6", "3~"),
  ];
}

export function evaluatePanelDesign(input: PanelDesignInput): PanelEvaluationResult {
  const supply = PANEL_SUPPLY_SPECS.find((s) => s.id === input.supplyId) ?? PANEL_SUPPLY_SPECS[2]!;
  const diversity = Math.min(1, Math.max(0.4, input.demandFactor));

  let totalConnectedKw = 0;
  let iL1 = 0;
  let iL2 = 0;
  let iL3 = 0;

  const issues: PanelValidationIssue[] = [];

  for (const c of input.circuits) {
    totalConnectedKw += c.powerKw;
    const effKw = c.powerKw * diversity;
    if (c.phases === 3) {
      if (supply.phases === 1) {
        issues.push({
          severity: "error",
          textHe: `המעגל ״${c.nameHe}״ הוא תלת-פאזי (3~) אך הלוח מוגדר כהזנה חד-פאזית (${supply.id})! החלף ללוח תלת-פאזי.`,
        });
      }
      const i3 = (effKw * 1000) / (Math.sqrt(3) * 400 * Math.max(0.6, c.cosPhi));
      iL1 += i3;
      iL2 += i3;
      iL3 += i3;
    } else {
      const i1 = (effKw * 1000) / (230 * Math.max(0.6, c.cosPhi));
      if (supply.phases === 1 || c.assignedPhase === "L1") iL1 += i1;
      else if (c.assignedPhase === "L2") iL2 += i1;
      else iL3 += i1;
    }
  }

  const round1 = (v: number) => Math.round(v * 10) / 10;
  const phaseCurrentsA = {
    L1: round1(iL1),
    L2: supply.phases === 3 ? round1(iL2) : 0,
    L3: supply.phases === 3 ? round1(iL3) : 0,
  };
  const maxPhaseCurrentA = Math.max(phaseCurrentsA.L1, phaseCurrentsA.L2, phaseCurrentsA.L3);
  const minPhaseCurrentA =
    supply.phases === 3
      ? Math.min(phaseCurrentsA.L1, phaseCurrentsA.L2, phaseCurrentsA.L3)
      : phaseCurrentsA.L1;

  const imbalancePct =
    supply.phases === 3 && maxPhaseCurrentA > 0
      ? Math.round(((maxPhaseCurrentA - minPhaseCurrentA) / maxPhaseCurrentA) * 100)
      : 0;

  const isWithinSupply = maxPhaseCurrentA <= supply.mainInA;

  if (!input.includeMainRcd) {
    issues.push({
      severity: "error",
      textHe: "חסר מפסק מגן (פחת 30mA Type A) בלוח — חובה להגנה בפני חישמול במעגלים סופיים!",
    });
  }

  if (!isWithinSupply) {
    issues.push({
      severity: "error",
      textHe: `עומס יתר על המפסק הראשי! הזרם המחושב (${maxPhaseCurrentA}A) חורג מהראשי (${supply.mainInA}A). הגדל חיבור או הוסף DLM.`,
    });
  }

  if (supply.phases === 3 && imbalancePct > 25 && input.circuits.length >= 3) {
    issues.push({
      severity: "warn",
      textHe: `חוסר איזון פאזות גבוה (${imbalancePct}% בין הפאזה העמוסה ביותר לקלה ביותר) — אזן את המעגלים החד-פאזיים בין L1, L2 ו-L3.`,
    });
  }

  if (input.circuits.some((c) => c.requiresEvDcProtection)) {
    issues.push({
      severity: "ok",
      textHe: "עמדת טעינה EV בלוח: ודא פחת ייעודי Type B (או Type A + 6mA DC) במעגל נפרד לפני/במקביל לפחת הדירתי.",
    });
  }

  if (input.includeSpd) {
    issues.push({
      severity: "ok",
      textHe: "מגן ברקים SPD Type 1+2 מותקן תקנית לפני הפחת עם אורך מוליכים ≤ 0.5 מ׳ לפס PE.",
    });
  } else {
    issues.push({
      severity: "warn",
      textHe: "מומלץ להוסיף מגן מתח יתר (SPD Type 1+2) לפני הפחת להגנה על מכשירים אלקטרוניים ואינדוקציה.",
    });
  }

  if (issues.every((i) => i.severity !== "error")) {
    issues.unshift({
      severity: "ok",
      textHe: `לוח תקני בסמכות חשמלאי מוסמך (${supply.labelHe}, ${input.earthing}) — כבל הזנה מזערי מומלץ: ${supply.minFeederSectionMm2} ממ״ר נחושת.`,
    });
  }

  return {
    supply,
    totalConnectedKw: round1(totalConnectedKw),
    demandKw: round1(totalConnectedKw * diversity),
    phaseCurrentsA,
    maxPhaseCurrentA,
    imbalancePct,
    isWithinSupply,
    issues,
  };
}
