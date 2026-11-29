import type { PDFBlock } from "@neoread/core";
import { formulaNumbers } from "../translation/formulaNumbers";

export type TheoryStatementKind =
  | "proposition"
  | "theorem"
  | "lemma"
  | "corollary"
  | "assumption"
  | "definition"
  | "hypothesis"
  | "claim"
  | "observation";

export interface TheoryReferenceMatch {
  index: number;
  text: string;
  /** Encoded label: e.g. `theory:proposition:1` or `equation:4` */
  label: string;
}

export interface TheoryPreviewRegion {
  target: PDFBlock;
  page: number;
  bounds: PDFBlock["bounds"];
  title: string;
  captionText?: string;
  kind: "theory" | "equation";
  imageBlockIds?: string[];
}

const STATEMENT_NUMBER = String.raw`(?:[A-Za-z]\.?\d+(?:\.\d+)*|\d+(?:\.\d+)*[a-z]?|[零〇一二三四五六七八九十百]+)`;

const THEORY_REF_RE = new RegExp(
  String.raw`(?:\b(Propositions?|Prop\.|Theorems?|Thm\.|Lemmas?|Corollar(?:y|ies)|Assumptions?|Definitions?|Def\.|Hypothes[ie]s|Claims?|Observations?)\s*(${STATEMENT_NUMBER})(?:\s*\([a-z0-9]+\))?|(命题|定理|引理|推论|假设|假说|定义)\s*(${STATEMENT_NUMBER})(?:\s*[（(][a-z0-9]+[)）])?)(?![\w.]*\d)`,
  "gi",
);

const EQUATION_REF_RE = new RegExp(
  String.raw`(?:\b(?:Equations?|Eqs?\.?)\s*(?:\(\s*([A-Za-z]?\.\d+|[A-Za-z]?\d+[a-z]?)\s*\)|([A-Za-z]?\.\d+|[A-Za-z]?\d+[a-z]?))|(?:公式|方程|式)\s*[（(]\s*([A-Za-z]?\.\d+|[A-Za-z]?\d+[a-z]?)\s*[)）])`,
  "gi",
);

const KIND_ZH_NAMES: Record<TheoryStatementKind, string> = {
  proposition: "命题",
  theorem: "定理",
  lemma: "引理",
  corollary: "推论",
  assumption: "假设",
  definition: "定义",
  hypothesis: "假说",
  claim: "断言",
  observation: "观察",
};

const KIND_PATTERNS: Record<TheoryStatementKind, string> = {
  proposition: String.raw`(?:Proposition|Prop\.?|命题)`,
  theorem: String.raw`(?:Theorem|Thm\.?|定理)`,
  lemma: String.raw`(?:Lemma|引理)`,
  corollary: String.raw`(?:Corollary|推论)`,
  assumption: String.raw`(?:Assumption|假设)`,
  definition: String.raw`(?:Definition|Def\.?|定义)`,
  hypothesis: String.raw`(?:Hypothesis|假说|假设)`,
  claim: String.raw`(?:Claim|断言)`,
  observation: String.raw`(?:Observation|观察)`,
};

function normalizeChineseNumeral(raw: string): string {
  const digits = "零一二三四五六七八九";
  let total = 0;
  let digit = 0;
  for (const ch of raw.replaceAll("〇", "零")) {
    if (ch === "十" || ch === "百") {
      total += (digit || 1) * (ch === "十" ? 10 : 100);
      digit = 0;
    } else {
      const idx = digits.indexOf(ch);
      if (idx >= 0) digit = idx;
    }
  }
  return String(total + digit);
}

function normalizeStatementNumber(value: string): string {
  const trimmed = value.trim();
  if (/^[零〇一二三四五六七八九十百]+$/.test(trimmed)) {
    return normalizeChineseNumeral(trimmed);
  }
  return trimmed.toLowerCase().replace(/^0+(?=\d)/, "");
}

function classifyTheoryKind(rawKind: string): TheoryStatementKind {
  const lower = rawKind.toLowerCase().replace(/\.$/, "");
  if (lower.startsWith("prop") || rawKind === "命题") return "proposition";
  if (lower.startsWith("thm") || lower.startsWith("theorem") || rawKind === "定理")
    return "theorem";
  if (lower.startsWith("lemma") || rawKind === "引理") return "lemma";
  if (lower.startsWith("corollar") || rawKind === "推论") return "corollary";
  if (lower.startsWith("assump") || rawKind === "假设") return "assumption";
  if (lower.startsWith("def") || rawKind === "定义") return "definition";
  if (lower.startsWith("hypothes") || rawKind === "假说") return "hypothesis";
  if (lower.startsWith("claim")) return "claim";
  return "observation";
}

export function theoryAndEquationReferences(text: string): TheoryReferenceMatch[] {
  const out: TheoryReferenceMatch[] = [];
  for (const m of text.matchAll(THEORY_REF_RE)) {
    const rawKind = m[1] || m[3];
    const rawNum = m[2] || m[4];
    if (!rawKind || !rawNum) continue;
    const kind = classifyTheoryKind(rawKind);
    const num = normalizeStatementNumber(rawNum);
    out.push({
      index: m.index,
      text: m[0],
      label: `theory:${kind}:${num}`,
    });
  }
  for (const m of text.matchAll(EQUATION_REF_RE)) {
    const rawEq = m[1] || m[2] || m[3];
    if (!rawEq) continue;
    const eqNum = normalizeStatementNumber(rawEq);
    out.push({
      index: m.index,
      text: m[0],
      label: `equation:${eqNum}`,
    });
  }
  return out.sort((a, b) => a.index - b.index);
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function unionPaddedBounds(
  items: PDFBlock[],
  padX = 0.015,
  padY = 0.01,
): PDFBlock["bounds"] {
  const x1 = Math.max(0, Math.min(...items.map((b) => b.bounds.x)) - padX);
  const y1 = Math.max(0, Math.min(...items.map((b) => b.bounds.y)) - padY);
  const x2 = Math.min(
    1,
    Math.max(...items.map((b) => b.bounds.x + b.bounds.width)) + padX,
  );
  const y2 = Math.min(
    1,
    Math.max(...items.map((b) => b.bounds.y + b.bounds.height)) + padY,
  );
  return {
    x: x1,
    y: y1,
    width: Math.max(0.04, x2 - x1),
    height: Math.max(0.03, y2 - y1),
  };
}

function isFormalStatementAnchor(
  block: PDFBlock,
  kind: TheoryStatementKind,
  normNum: string,
): boolean {
  if (["header", "footer", "number", "caption", "table_title"].includes(block.label)) {
    return false;
  }
  const text = block.text.trim();
  if (!text) return false;
  // Strip optional leading markdown bold/italic markers or appendix prefix
  const cleaned = text
    .replace(/^[*_#\s]+/, "")
    .replace(/^(?:online\s+appendix\s+|appendix\s+|附录\s*)/i, "");

  const headRe = new RegExp(
    String.raw`^${KIND_PATTERNS[kind]}\s*(${STATEMENT_NUMBER})(?![\w.]*\d)\s*(.*)$`,
    "is",
  );
  const m = headRe.exec(cleaned);
  if (!m) return false;
  if (normalizeStatementNumber(m[1]) !== normNum) return false;

  const rest = m[2].replace(/^[*_]+/, "").trim();
  if (!rest) return true; // Standalone header block like "Proposition 1"

  // Formal LaTeX theorem headers have punctuation (., :, —) or parenthetical title "(Optimal Auction)."
  if (/^[.。:：—–-]/.test(rest)) return true;
  if (/^[（(][^）)]{1,100}[)）]/.test(rest)) {
    const afterParen = rest.replace(/^[（(][^）)]{1,100}[)）]\s*/, "");
    if (!afterParen || /^[.。:：—–-]|[A-Z\u4e00-\u9fa5]/.test(afterParen)) {
      return true;
    }
  }

  // Reject clear body-sentence mentions like "Proposition 1 shows that..." or "Proposition 1 and Lemma 2..."
  if (
    /^(?:shows?|implies?|states?|holds?|follows?|is\b|are\b|was\b|has\b|can\b|and\b|or\b|in\b|of\b|above\b|below\b|,|，|表明|说明|意味着|成立|可知|给出|与|和|及)/i.test(
      rest,
    )
  ) {
    return false;
  }

  // Accept LaTeX theorem environments without dot where statement starts with capital letter / math / Chinese formal lead
  return /^(?:Suppose|Let|Under|Assume|For\s+(?:all|any|each|every)|If\b|In\s+(?:any|the|equilibrium)|There\s+(?:exists?|is)|Consider|Given|When\b|若|设|假定|在|当|对于|存在)/.test(
    rest,
  );
}

/**
 * Resolves `theory:<kind>:<num>` or `equation:<num>` into a complete cropped PDF preview region.
 */
export function resolveTheoryOrEquationRegion(
  blocks: PDFBlock[],
  encodedLabel: string,
  sourceBlockId?: string,
): TheoryPreviewRegion | undefined {
  if (encodedLabel.startsWith("equation:")) {
    const eqTarget = normalizeStatementNumber(encodedLabel.slice(9));
    return resolveEquationRegion(blocks, eqTarget);
  }
  if (!encodedLabel.startsWith("theory:")) return undefined;
  const [, rawKind, rawNum] = encodedLabel.split(":");
  if (!rawKind || !rawNum) return undefined;
  const kind = rawKind as TheoryStatementKind;
  if (!(kind in KIND_PATTERNS)) return undefined;
  const normNum = normalizeStatementNumber(rawNum);

  const candidates = blocks
    .map((b, idx) => ({ block: b, idx }))
    .filter(({ block }) => isFormalStatementAnchor(block, kind, normNum));

  if (!candidates.length) return undefined;
  // Prefer a target block different from the block where the user clicked a mention
  const chosen =
    candidates.find((c) => c.block.id !== sourceBlockId) ?? candidates[0];
  const anchor = chosen.block;
  const page = anchor.page;
  const statementBlocks: PDFBlock[] = [anchor];

  // Collect immediate continuation blocks of the formal statement (e.g. multi-part (i)/(ii) or display math)
  const stopRe =
    /^(?:[*_#\s]*(?:Proof|Sketch\s+of\s+Proof|证明|证[:：.\s]|Proposition|Theorem|Lemma|Corollary|Assumption|Definition|Remark|Example|Section|\d+(?:\.\d+)*\s+[A-Z]))/i;

  for (let i = chosen.idx + 1; i < blocks.length && statementBlocks.length < 6; i++) {
    const next = blocks[i];
    if (next.page !== page) break;
    if (
      [
        "header",
        "footer",
        "number",
        "figure",
        "image",
        "chart",
        "table",
        "paragraph_title",
        "doc_title",
      ].includes(next.label)
    ) {
      break;
    }
    const prev = statementBlocks[statementBlocks.length - 1];
    const vGap = next.bounds.y - (prev.bounds.y + prev.bounds.height);
    if (vGap > 0.055) break;

    const trimmed = next.text.trim();
    if (stopRe.test(trimmed)) break;

    const anchorIsShortHeader = anchor.text.trim().length < 90 && statementBlocks.length === 1;
    const isFormula =
      next.label === "display_formula" || next.label === "formula_number";
    const isSubPart =
      /^(?:\([a-z0-9]+\)|\([ivx]+\)|[a-z0-9]\)|•|-|\d+\.)\s/i.test(trimmed);
    const followsFormula =
      prev.label === "display_formula" &&
      trimmed.length < 220 &&
      /^(?:where|with|and|for|subject\s+to|s\.t\.|其中|式中|且|满足)/i.test(trimmed);

    if (anchorIsShortHeader || isFormula || isSubPart || followsFormula) {
      statementBlocks.push(next);
    } else {
      break;
    }
  }

  // Widen bounds horizontally across the text column so right-aligned equation numbers or wide lines fit cleanly
  const rawBounds = unionPaddedBounds(statementBlocks, 0.015, 0.012);
  const pageTextBlocks = blocks.filter(
    (b) => b.page === page && b.label === "text" && b.bounds.width > 0.35,
  );
  if (pageTextBlocks.length > 0) {
    const colMinX = Math.max(
      0,
      Math.min(rawBounds.x, ...pageTextBlocks.map((b) => b.bounds.x)) - 0.01,
    );
    const colMaxX = Math.min(
      1,
      Math.max(
        rawBounds.x + rawBounds.width,
        ...pageTextBlocks.map((b) => b.bounds.x + b.bounds.width),
      ) + 0.01,
    );
    rawBounds.x = colMinX;
    rawBounds.width = Math.max(rawBounds.width, colMaxX - colMinX);
  }

  const imageBlockIds = statementBlocks
    .filter((b) => !!b.image)
    .map((b) => b.id);
  const captionText = statementBlocks
    .filter((b) => b.label !== "formula_number")
    .map((b) => b.text.trim())
    .filter(Boolean)
    .join("\n");

  return {
    target: anchor,
    page,
    bounds: rawBounds,
    title: `${KIND_ZH_NAMES[kind]} ${normNum.toUpperCase()} · 第 ${page} 页`,
    captionText: captionText || undefined,
    kind: "theory",
    imageBlockIds: imageBlockIds.length ? imageBlockIds : undefined,
  };
}

function normalizeEqToken(raw: string): string {
  return raw
    .trim()
    .replace(/^[（([\s]+|[)）\]\s.]+$/g, "")
    .toLowerCase()
    .replace(/^0+(?=\d)/, "");
}

function resolveEquationRegion(
  blocks: PDFBlock[],
  eqTarget: string,
): TheoryPreviewRegion | undefined {
  const { byFormula } = formulaNumbers(blocks);
  let formulaBlock: PDFBlock | undefined;
  let numberBlock: PDFBlock | undefined;

  for (const b of blocks) {
    if (b.label === "display_formula") {
      const paired = byFormula.get(b.id);
      if (paired && normalizeEqToken(paired) === eqTarget) {
        formulaBlock = b;
        numberBlock = blocks.find(
          (nb) =>
            nb.page === b.page &&
            nb.label === "formula_number" &&
            normalizeEqToken(nb.text) === eqTarget,
        );
        break;
      }
      // Also check `\tag{4}` or trailing `(4)` inside formula LaTeX text
      const tagRe = new RegExp(
        String.raw`(?:\\tag\{|\()\s*${escapeRegExp(eqTarget)}\s*(?:\}|\))\s*$`,
        "i",
      );
      if (tagRe.test(b.text.trim())) {
        formulaBlock = b;
        break;
      }
    }
  }

  if (!formulaBlock) {
    numberBlock = blocks.find(
      (b) =>
        b.label === "formula_number" && normalizeEqToken(b.text) === eqTarget,
    );
    if (numberBlock) {
      const samePageFormulas = blocks
        .filter((b) => b.page === numberBlock!.page && b.label === "display_formula")
        .sort(
          (a, b) =>
            Math.abs(a.bounds.y - numberBlock!.bounds.y) -
            Math.abs(b.bounds.y - numberBlock!.bounds.y),
        );
      formulaBlock = samePageFormulas[0] ?? numberBlock;
    }
  }

  if (!formulaBlock) return undefined;
  const page = formulaBlock.page;
  const regionBlocks = [formulaBlock, ...(numberBlock ? [numberBlock] : [])];

  // Include 1 line of context right above the formula if it introduces the equation (e.g. "Specifically, utility is given by:")
  const idx = blocks.indexOf(formulaBlock);
  if (idx > 0) {
    const prev = blocks[idx - 1];
    if (
      prev.page === page &&
      prev.label === "text" &&
      formulaBlock.bounds.y - (prev.bounds.y + prev.bounds.height) < 0.035 &&
      prev.bounds.height < 0.08
    ) {
      regionBlocks.unshift(prev);
    }
  }

  const bounds = unionPaddedBounds(regionBlocks, 0.02, 0.014);
  bounds.x = Math.max(0, Math.min(bounds.x, 0.08));
  bounds.width = Math.min(1 - bounds.x, Math.max(bounds.width, 0.84));

  return {
    target: formulaBlock,
    page,
    bounds,
    title: `公式 (${eqTarget.toUpperCase()}) · 第 ${page} 页`,
    captionText: formulaBlock.text.trim() || undefined,
    kind: "equation",
    imageBlockIds: formulaBlock.image ? [formulaBlock.id] : undefined,
  };
}
