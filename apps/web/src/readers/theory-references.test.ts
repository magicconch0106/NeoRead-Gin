import { describe, expect, it } from "vitest";
import type { PDFBlock } from "@neoread/core";
import {
  resolveTheoryOrEquationRegion,
  theoryAndEquationReferences,
} from "./theory-references";

function makeBlock(
  id: string,
  page: number,
  label: string,
  text: string,
  y: number,
  height = 0.04,
  x = 0.12,
  width = 0.76,
): PDFBlock {
  return {
    id,
    page,
    label,
    text,
    bounds: { x, y, width, height },
  };
}

describe("theoryAndEquationReferences", () => {
  it("recognizes English and Chinese propositions, lemmas, theorems, assumptions, and equations", () => {
    const en =
      "Under Assumption 1 and Lemma A.2, Proposition 1 characterizes the equilibrium in Equation (4) and Eq. 5.";
    expect(theoryAndEquationReferences(en).map((m) => m.label)).toEqual([
      "theory:assumption:1",
      "theory:lemma:a.2",
      "theory:proposition:1",
      "equation:4",
      "equation:5",
    ]);

    const zh = "结合假设 1 与引理二，由式（4）和公式 (A.1) 可推得命题 1 与定理 2。";
    expect(theoryAndEquationReferences(zh).map((m) => m.label)).toEqual([
      "theory:assumption:1",
      "theory:lemma:2",
      "equation:4",
      "equation:a.1",
      "theory:proposition:1",
      "theory:theorem:2",
    ]);
  });

  it("resolves formal Proposition statement blocks while skipping casual mentions", () => {
    const blocks: PDFBlock[] = [
      makeBlock(
        "intro-mention",
        2,
        "text",
        "Proposition 1 shows that full disclosure is suboptimal when competition is weak.",
        0.3,
      ),
      makeBlock(
        "prop-head",
        8,
        "text",
        "Proposition 1 (Optimal Information Design). Under Assumptions 1 and 2, the seller's optimal signal structure satisfies:",
        0.22,
        0.05,
      ),
      makeBlock(
        "prop-eq",
        8,
        "display_formula",
        "\\pi^*(s) = \\max_{q} E[v | s]",
        0.28,
        0.04,
        0.25,
        0.45,
      ),
      makeBlock(
        "prop-eq-num",
        8,
        "formula_number",
        "(4)",
        0.285,
        0.03,
        0.82,
        0.05,
      ),
      makeBlock(
        "prop-proof",
        8,
        "text",
        "Proof. By backward induction, consider first the bidding stage...",
        0.34,
        0.06,
      ),
    ];

    const propRegion = resolveTheoryOrEquationRegion(
      blocks,
      "theory:proposition:1",
      "intro-mention",
    );
    expect(propRegion).toBeDefined();
    expect(propRegion!.page).toBe(8);
    expect(propRegion!.target.id).toBe("prop-head");
    expect(propRegion!.title).toBe("命题 1 · 第 8 页");
    expect(propRegion!.captionText).toContain("Optimal Information Design");
    expect(propRegion!.captionText).not.toContain("Proof.");

    const eqRegion = resolveTheoryOrEquationRegion(
      blocks,
      "equation:4",
      "intro-mention",
    );
    expect(eqRegion).toBeDefined();
    expect(eqRegion!.page).toBe(8);
    expect(eqRegion!.target.id).toBe("prop-eq");
    expect(eqRegion!.title).toBe("公式 (4) · 第 8 页");
  });
});
