"use client";

import katex from "katex";

/**
 * Converts clean ASCII/Unicode physics formulas (e.g. "E = F / q", "Z = √(R² + X_L²)")
 * into crisp vertical KaTeX HTML inside strict LTR isolation.
 */
function toLatex(expr: string): string {
  let s = expr.trim();

  // Common Greek & symbols
  s = s
    .replace(/·/g, " \\cdot ")
    .replace(/×/g, " \\times ")
    .replace(/−/g, " - ")
    .replace(/±/g, " \\pm ")
    .replace(/½/g, "\\frac{1}{2}")
    .replace(/π/g, "\\pi ")
    .replace(/ρ/g, "\\rho ")
    .replace(/η/g, "\\eta ")
    .replace(/τ/g, "\\tau ")
    .replace(/φ/g, "\\varphi ")
    .replace(/Φ/g, "\\Phi ")
    .replace(/Δ/g, "\\Delta ")
    .replace(/Ω/g, "\\Omega ")
    .replace(/µ/g, "\\mu ")
    .replace(/₁/g, "_1")
    .replace(/₂/g, "_2")
    .replace(/²/g, "^2")
    .replace(/³/g, "^3")
    .replace(/⁻⁶/g, "^{-6}")
    .replace(/⁹/g, "^9");

  // Square roots: √(A + B) or √2 or √3
  s = s.replace(/√\(([^)]+)\)/g, "\\sqrt{$1}");
  s = s.replace(/√([0-9A-Za-z]+)/g, "\\sqrt{$1}");

  // Subscripts like R_T, X_L, U_ph, I_L, W_C, P_out, P_in, U_max, U_rms
  s = s.replace(/([A-Za-z])_([A-Za-z0-9]+)/g, "$1_{\\text{$2}}");

  // Clean simple single fraction after "=": LHS = NUM / DEN
  const eqIdx = s.indexOf("=");
  if (eqIdx > 0) {
    const lhs = s.slice(0, eqIdx).trim();
    const rhs = s.slice(eqIdx + 1).trim();
    const slashParts = rhs.split(" / ");
    if (slashParts.length === 2) {
      const num = slashParts[0].trim().replace(/^\((.+)\)$/, "$1");
      const den = slashParts[1].trim().replace(/^\((.+)\)$/, "$1");
      return `${lhs} = \\frac{${num}}{${den}}`;
    }
  }

  return s;
}

export function FormulaKatex({ expr }: { expr: string }) {
  const html = katex.renderToString(toLatex(expr), {
    throwOnError: false,
    output: "html",
    displayMode: false,
  });
  return (
    <span
      dir="ltr"
      style={{ unicodeBidi: "isolate", display: "inline-block" }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
