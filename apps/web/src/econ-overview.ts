import * as apiModule from "@neoread/api";
import type { Document, PDFBlock } from "@neoread/core";

const { api } = apiModule;

export type EconPaperParadigm = "empirical" | "theoretical" | "hybrid";

export interface EconCardSection {
  title: string;
  body: string;
  pages?: number[];
}

export interface EconReadingCardData {
  paradigm: EconPaperParadigm;
  paradigmLabel: string;
  oneLineTakeaway: string;
  sections: EconCardSection[];
  updatedAt: string;
}

const STORAGE_PREFIX = "neoread.econ-card.v1.";
const ECON_SESSION_TITLE = "经管精读卡片";

export function loadCachedEconCard(docId: string): EconReadingCardData | null {
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${docId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as EconReadingCardData;
    if (parsed && Array.isArray(parsed.sections) && parsed.sections.length > 0) {
      return parsed;
    }
  } catch {
    /* Ignore malformed cache */
  }
  return null;
}

export function saveCachedEconCard(docId: string, card: EconReadingCardData) {
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${docId}`, JSON.stringify(card));
  } catch {
    /* Storage quota may be full */
  }
}

/**
 * Parse `【小标题】正文` segments from overview summary text into structured blocks.
 */
export function parseStructuredSummary(
  summary: string,
): Array<{ heading?: string; body: string }> {
  const trimmed = summary.trim();
  if (!trimmed.includes("【") || !trimmed.includes("】")) {
    return [{ body: trimmed }];
  }
  const regex = /【([^】]{2,24})】\s*([\s\S]*?)(?=【[^】]{2,24}】|$)/g;
  const parts: Array<{ heading?: string; body: string }> = [];
  let firstMatchIndex = -1;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(trimmed)) !== null) {
    if (firstMatchIndex < 0) firstMatchIndex = match.index;
    const heading = match[1].trim();
    const body = match[2].trim();
    if (body) parts.push({ heading, body });
  }
  if (!parts.length) return [{ body: trimmed }];
  if (firstMatchIndex > 0) {
    const lead = trimmed.slice(0, firstMatchIndex).trim();
    if (lead) parts.unshift({ body: lead });
  }
  return parts;
}

const EMPIRICAL_SIGNAL_RE =
  /\b(?:difference-in-differences|diff-in-diffs|DID|2SLS|instrumental\s+variable|regression\s+discontinuity|RDD|fixed\s+effects|standard\s+errors\s+clustered|panel\s+data|OLS|PPML|event\s+study)\b|双重差分|工具变量|断点回归|固定效应|聚类标准误|被解释变量|核心解释变量|面板数据|平行趋势/gi;

const THEORY_SIGNAL_RE =
  /\b(?:Proposition\s+\d+|Theorem\s+\d+|Lemma\s+\d+|Corollary\s+\d+|Assumption\s+\d+|Subgame\s+Perfect|Bayesian\s+Nash|Perfect\s+Bayesian|equilibrium|comparative\s+statics|mechanism\s+design|information\s+design|Bayesian\s+persuasion)\b|命题\s*\d+|定理\s*\d+|引理\s*\d+|推论\s*\d+|均衡|博弈时序|比较静态|机制设计|信息设计/gi;

export function detectPaperParadigmHint(text: string): EconPaperParadigm {
  const empCount = (text.match(EMPIRICAL_SIGNAL_RE) || []).length;
  const theoCount = (text.match(THEORY_SIGNAL_RE) || []).length;
  if (empCount >= 4 && theoCount >= 4) return "hybrid";
  if (theoCount >= 3 && theoCount > empCount * 1.2) return "theoretical";
  return "empirical";
}

function buildCorpusExcerpt(blocks: PDFBlock[], maxChars = 28000): string {
  const usable = blocks.filter(
    (b) =>
      b.text?.trim() &&
      b.label !== "header" &&
      b.label !== "footer" &&
      b.label !== "number",
  );
  if (!usable.length) return "";

  const prioritySectionRe =
    /^(?:\d+(?:\.\d+)*\.?\s+|[IVX]+\.?\s+)?(?:abstract|introduction|data|empirical|identification|methodology|research\s+design|model|setup|the\s+environment|equilibrium|main\s+results|results|mechanism|heterogeneity|conclusion|摘要|引言|问题的提出|文献综述|理论分析|模型设定|基本模型|研究设计|数据来源|识别策略|实证结果|基准回归|机制检验|异质性|结论)/i;
  const formalStatementRe =
    /^(?:Proposition|Theorem|Lemma|Corollary|Assumption|Definition|Hypothesis|命题|定理|引理|推论|假设)\s*[A-Z]?\d+/i;

  const picked = new Set<number>();
  // Always keep front matter & abstract/intro (pages 1-4)
  usable.forEach((b, idx) => {
    if (b.page <= 4) picked.add(idx);
  });
  // Keep headings + following 4 blocks on priority sections, formal propositions, and table/figure captions
  usable.forEach((b, idx) => {
    const t = b.text.trim();
    if (
      (["paragraph_title", "doc_title", "heading"].includes(b.label) &&
        prioritySectionRe.test(t)) ||
      formalStatementRe.test(t) ||
      ["caption", "table_title", "figure_title"].includes(b.label)
    ) {
      const span = formalStatementRe.test(t) ? 3 : 5;
      for (let j = idx; j < Math.min(usable.length, idx + span); j++) {
        picked.add(j);
      }
    }
  });
  // Keep final 2 pages (conclusion)
  const maxPage = usable[usable.length - 1]?.page ?? 1;
  usable.forEach((b, idx) => {
    if (b.page >= Math.max(1, maxPage - 1)) picked.add(idx);
  });

  const sortedIndices = [...picked].sort((a, b) => a - b);
  const chunks: string[] = [];
  let total = 0;
  let lastPage = -1;
  for (const idx of sortedIndices) {
    const b = usable[idx];
    const prefix = b.page !== lastPage ? `\n[第 ${b.page} 页]\n` : "";
    lastPage = b.page;
    const line = `${prefix}${b.text.trim()}`;
    if (total + line.length > maxChars) break;
    chunks.push(line);
    total += line.length + 1;
  }
  return chunks.join("\n");
}

function buildEconCardPrompt(
  doc: Document,
  excerpt: string,
  hint: EconPaperParadigm,
): string {
  return `你是一位资深的经济学、金融学与管理学学术审稿人与合作者。请阅读下方论文《${doc.title}》的原文摘录（初步特征偏向：${
    hint === "theoretical"
      ? "理论建模/博弈论"
      : hint === "hybrid"
        ? "理论建模+实证检验"
        : "实证微观计量/因果识别"
  }），判断论文的真实研究范式，并生成一份严谨、精准、不虚构数据的中文「经管精读结构化卡片」。

严格要求：
1. 只输出一个合法 JSON 对象（不要加 \`\`\`json 围栏或任何额外解释文字），格式如下：
{
  "paradigm": "empirical" | "theoretical" | "hybrid",
  "paradigmLabel": "实证研究框架" | "理论模型框架" | "理论+实证框架",
  "oneLineTakeaway": "一句话核心命题或因果发现（保留关键术语与效应方向）",
  "sections": [
    {
      "title": "维度标题",
      "body": "条理清晰的分析内容（可使用简洁的项目符号 • 分点，保留关键变量符号、统计显著性或命题编号，不把相关性夸大为因果）",
      "pages": [页码整数数组，仅填写摘录中明确出现的页码，如 [1, 3]]
    }
  ]
}
2. 根据论文范式选择最匹配的 sections（5～6 个维度）：
   - 若为【实证论文 (empirical)】：
     1) 研究问题与边际贡献（针对哪支文献缺口，核心推进是什么）
     2) 数据来源与样本构造（数据库名称、国家/行业、时间跨度、样本筛选与最终观测值）
     3) 核心变量定义（被解释变量 Y、核心解释变量 X/Treatment 的具体度量）
     4) 识别策略与内生性处理（基准计量模型 OLS/PPML/Logit、DID/IV/RDD/事件研究设计、外生冲击来源、固定效应控制与标准误聚类层级）
     5) 基准发现与经济显著性（核心系数方向、量级含义、平行趋势或排他性检验）
     6) 机制渠道、异质性与审稿视角局限（检验了哪些机制、在何类子样本更显著、潜在内生性或外部有效性边界）
   - 若为【理论论文 (theoretical)】：
     1) 核心问题与文献定位（解释什么异象或机制设计难题，与经典模型的本质差异）
     2) 模型环境与博弈参与人（Players、行动空间、收益/效用函数与参数经济含义）
     3) 信息结构与博弈时序 Timing（对称/非对称信息、信号结构、承诺能力与阶段顺序）
     4) 核心均衡命题与经济学直觉（均衡概念如 PBE/SPNE、主要 Proposition/Theorem 结论及背后的权衡 Trade-off 直觉）
     5) 关键假设与边界条件（结论成立依赖的 Assumption、单调性/凹凸性或参数阈值，放松后如何变化）
     6) 比较静态与政策/管理启示（关键外生参数变化对均衡结果和社会福利的影响）
   - 若为【理论+实证混合论文 (hybrid)】：依次覆盖「研究问题与边际贡献」「理论模型核心假说与机制」「数据与核心变量」「识别策略与内生性处理」「主要实证结果与机制检验」「局限与扩展方向」。

论文原文摘录如下：
${excerpt}`;
}

export function parseEconCardResponse(raw: string): EconReadingCardData | null {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try {
    const obj = JSON.parse(candidate.slice(start, end + 1)) as Partial<EconReadingCardData>;
    if (!obj || !Array.isArray(obj.sections) || !obj.sections.length) return null;
    const paradigm: EconPaperParadigm =
      obj.paradigm === "theoretical" || obj.paradigm === "hybrid"
        ? obj.paradigm
        : "empirical";
    const paradigmLabel =
      obj.paradigmLabel?.trim() ||
      (paradigm === "theoretical"
        ? "理论模型框架"
        : paradigm === "hybrid"
          ? "理论+实证框架"
          : "实证研究框架");
    const sections: EconCardSection[] = obj.sections
      .filter((s) => s && typeof s.title === "string" && typeof s.body === "string")
      .map((s) => ({
        title: s.title.trim(),
        body: s.body.trim(),
        pages: Array.isArray(s.pages)
          ? [...new Set(s.pages.filter((p) => Number.isInteger(p) && p > 0))]
          : [],
      }))
      .filter((s) => s.title && s.body);
    if (!sections.length) return null;
    return {
      paradigm,
      paradigmLabel,
      oneLineTakeaway: (obj.oneLineTakeaway || "").trim(),
      sections,
      updatedAt: new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export async function loadSavedEconCardFromSession(
  docId: string,
): Promise<EconReadingCardData | null> {
  const cached = loadCachedEconCard(docId);
  if (cached) return cached;
  if (typeof api.chatSessions !== "function") return null;
  try {
    const sessions = await api.chatSessions(docId);
    const target = sessions.find((s) => s.title === ECON_SESSION_TITLE);
    if (!target || typeof api.sessionMessages !== "function") return null;
    const messages = await api.sessionMessages(docId, target.id);
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === "assistant") {
        const parsed = parseEconCardResponse(messages[i].content);
        if (parsed) {
          saveCachedEconCard(docId, parsed);
          return parsed;
        }
      }
    }
  } catch {
    /* Ignore session lookup errors */
  }
  return null;
}

export async function generateEconReadingCard(
  doc: Document,
  signal: AbortSignal,
  onProgress?: (statusText: string) => void,
): Promise<EconReadingCardData> {
  onProgress?.("正在提取论文核心章节与研究设计原文…");
  let excerpt = "";
  if (doc.type === "pdf") {
    const blocks = await api.blocks(doc.id, signal);
    excerpt = buildCorpusExcerpt(blocks);
  } else {
    const blocks = await api.epubBlocks(doc.id);
    excerpt = blocks
      .map((b) => b.text.trim())
      .filter(Boolean)
      .join("\n")
      .slice(0, 28000);
  }
  if (!excerpt.trim()) {
    throw new Error("当前文档尚未提取出可用正文，请等待解析完成后重试。");
  }

  const aiCfg = await api.aiConfig();
  const provider = aiCfg.primary || "api";
  const hint = detectPaperParadigmHint(excerpt);
  onProgress?.(
    hint === "theoretical"
      ? "识别到理论/博弈模型特征，正在提炼参与人、时序与核心命题…"
      : hint === "hybrid"
        ? "识别到理论+实证特征，正在提炼假说推导与因果识别设计…"
        : "识别到实证研究特征，正在提炼数据变量、识别策略与基准结论…",
  );

  const sessions = await api.chatSessions(doc.id, signal);
  let session = sessions.find((s) => s.title === ECON_SESSION_TITLE);
  if (!session) {
    session = await api.createChatSession(doc.id, provider);
    session = await api.updateChatSession(doc.id, session.id, {
      title: ECON_SESSION_TITLE,
    });
  }

  const prompt = buildEconCardPrompt(doc, excerpt, hint);
  const run = await api.startChatRun(doc.id, session.id, {
    provider,
    prompt,
    context: "",
    references: [],
    attachments: [],
    webSearch: false,
  });

  let fullText = "";
  try {
    await apiModule.watchChatRun(
      doc.id,
      session.id,
      run.id,
      signal,
      (event) => {
        if (event.event === "delta") {
          fullText += event.data.text;
        } else if (event.event === "error") {
          throw new Error(event.data.error || "精读卡片生成失败");
        }
      },
    );
  } catch (err) {
    if (signal.aborted) {
      void api.cancelChatRun(doc.id, session.id, run.id).catch(() => {});
    }
    throw err;
  }

  const parsed = parseEconCardResponse(fullText);
  if (!parsed) {
    throw new Error("模型返回格式未完整闭合，请点击重试。");
  }
  saveCachedEconCard(doc.id, parsed);
  return parsed;
}

export function econCardToMarkdown(
  docTitle: string,
  card: EconReadingCardData,
): string {
  const lines: string[] = [
    `## 经管精读卡片（${card.paradigmLabel}）`,
    `> **论文**：${docTitle}`,
  ];
  if (card.oneLineTakeaway) {
    lines.push(`> **核心结论**：${card.oneLineTakeaway}`);
  }
  lines.push("");
  for (const sec of card.sections) {
    const pageTag =
      sec.pages && sec.pages.length > 0
        ? `（第 ${sec.pages.join(", ")} 页）`
        : "";
    lines.push(`### ${sec.title}${pageTag}`);
    lines.push(sec.body);
    lines.push("");
  }
  return lines.join("\n").trim();
}

export async function saveEconCardToDocumentNote(
  doc: Document,
  card: EconReadingCardData,
): Promise<void> {
  const current = await api.documentNote(doc.id);
  const md = econCardToMarkdown(doc.title, card);
  const markerStart = "<!-- neoread:econ-card:start -->";
  const markerEnd = "<!-- neoread:econ-card:end -->";
  const wrapped = `${markerStart}\n${md}\n${markerEnd}`;
  const existing = current.body || "";
  let nextBody: string;
  if (existing.includes(markerStart) && existing.includes(markerEnd)) {
    const startIdx = existing.indexOf(markerStart);
    const endIdx = existing.indexOf(markerEnd) + markerEnd.length;
    nextBody = `${existing.slice(0, startIdx)}${wrapped}${existing.slice(endIdx)}`.trim();
  } else if (existing.trim()) {
    nextBody = `${wrapped}\n\n---\n\n${existing.trim()}`;
  } else {
    nextBody = wrapped;
  }
  await api.saveDocumentNote(doc.id, nextBody);
}
