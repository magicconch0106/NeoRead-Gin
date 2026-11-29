import { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  RefreshCw,
  Square,
  ArrowUpRight,
  Sparkles,
  NotebookPen,
  Check,
} from "lucide-react";
import type {
  Document,
  DocumentLocation,
  DocumentOverview,
  OverviewJob,
} from "@neoread/core";
import { api } from "@neoread/api";
import { Badge } from "@neoread/ui/components/badge";
import { Button } from "@neoread/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@neoread/ui/components/dialog";
import {
  generateEconReadingCard,
  loadSavedEconCardFromSession,
  parseStructuredSummary,
  saveEconCardToDocumentNote,
  type EconReadingCardData,
} from "./econ-overview";

const labels: Record<OverviewJob["status"], string> = {
  missing: "尚未生成概要",
  queued: "等待生成概要",
  running: "正在生成概要",
  waiting: "等待可用模型",
  complete: "概要已生成",
  partial: "概要覆盖部分原文",
  failed: "概要生成失败",
  canceled: "概要生成已取消",
  stale: "原文已更新，概要需要重新生成",
};
export function useOverviewJobs() {
  const [jobs, setJobs] = useState<OverviewJob[]>([]);
  useEffect(() => {
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    const poll = async () => {
      try {
        const next = await api.overviewJobs();
        if (!stopped) setJobs(next);
      } catch {
        /* The overview panel exposes actionable errors on demand. */
      } finally {
        if (!stopped) timer = setTimeout(poll, 2000);
      }
    };
    void poll();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, []);
  return jobs;
}
export function CoverOverview({
  job,
  onOpen,
}: {
  job: OverviewJob;
  onOpen: () => void;
}) {
  const active = ["queued", "running", "waiting", "failed"].includes(
    job.status,
  );
  const [visible, setVisible] = useState(active);
  useEffect(() => {
    if (active) {
      setVisible(true);
      return;
    }
    const timer = setTimeout(() => setVisible(false), 750);
    return () => clearTimeout(timer);
  }, [active]);
  if (!visible) return null;
  return (
    <Button
      variant="ghost"
      className="cover-processing"
      data-compact
      data-leaving={!active}
      data-document-action
      onClick={onOpen}
      title={job.error || labels[job.status]}
    >
      <span className="processing-step-heading" role="status">
        <BookOpen className="size-3.5" />
        <span>{labels[job.status]}</span>
        {job.totalPassages > 0 && (
          <small>
            {Math.floor((job.compiledPassages / job.totalPassages) * 100)}%
          </small>
        )}
      </span>
    </Button>
  );
}
export function DocumentOverviewDialog({
  document: doc,
  onClose,
  onNavigate,
}: {
  document: Document | null;
  onClose: () => void;
  onNavigate?: (location: DocumentLocation) => Promise<void>;
}) {
  const [data, setData] = useState<DocumentOverview | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [econCard, setEconCard] = useState<EconReadingCardData | null>(null);
  const [econBusy, setEconBusy] = useState(false);
  const [econProgress, setEconProgress] = useState("");
  const [econError, setEconError] = useState("");
  const [noteSaved, setNoteSaved] = useState(false);
  const econAbort = useRef<AbortController | null>(null);
  useEffect(() => {
    setEconCard(null);
    setEconError("");
    setEconProgress("");
    setNoteSaved(false);
    econAbort.current?.abort();
    if (!doc) return;
    let active = true;
    void loadSavedEconCardFromSession(doc.id).then((saved) => {
      if (active && saved) setEconCard(saved);
    });
    return () => {
      active = false;
      econAbort.current?.abort();
    };
  }, [doc?.id]);
  const runEconCard = async () => {
    if (!doc || econBusy) return;
    const controller = new AbortController();
    econAbort.current = controller;
    setEconBusy(true);
    setEconError("");
    setNoteSaved(false);
    setEconProgress("正在读取原文结构…");
    try {
      const card = await generateEconReadingCard(
        doc,
        controller.signal,
        setEconProgress,
      );
      if (!controller.signal.aborted) setEconCard(card);
    } catch (e) {
      if (!controller.signal.aborted) {
        setEconError((e as Error).message || "生成经管精读卡片失败");
      }
    } finally {
      if (econAbort.current === controller) econAbort.current = null;
      setEconBusy(false);
      setEconProgress("");
    }
  };
  const saveCardNote = async () => {
    if (!doc || !econCard) return;
    try {
      await saveEconCardToDocumentNote(doc, econCard);
      setNoteSaved(true);
    } catch (e) {
      setEconError((e as Error).message || "保存至论文笔记失败");
    }
  };
  useEffect(() => {
    if (!doc) return;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    const poll = async () => {
      try {
        const value = await api.documentOverview(doc.id);
        if (stopped) return;
        setData(value);
        setError("");
        if (["queued", "running", "waiting"].includes(value.status))
          timer = setTimeout(poll, 1500);
      } catch (e) {
        if (!stopped) setError((e as Error).message);
      }
    };
    void poll();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [doc?.id, data?.status]);
  const generate = async () => {
    if (!doc || busy) return;
    setBusy(true);
    setError("");
    try {
      setData(
        await api.generateOverview(
          doc.id,
          data?.status === "complete" ||
            (data?.status === "partial" && !!data.content) ||
            !!data?.stale,
        ),
      );
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const cancel = async () => {
    if (!doc || busy) return;
    setBusy(true);
    try {
      await api.cancelOverview(doc.id);
      setData(await api.documentOverview(doc.id));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const navigate = async (location: DocumentLocation) => {
    if (!doc || !data || !onNavigate) return;
    try {
      const current = await api.documentOverview(doc.id);
      if (current.stale || current.corpusRevision !== data.corpusRevision) {
        setData(current);
        setError("原文已更新，请先重新生成概要。");
        return;
      }
      await onNavigate(location);
      onClose();
    } catch (e) {
      setError((e as Error).message);
    }
  };
  const running =
    !!data && ["queued", "running", "waiting"].includes(data.status);
  const content = data?.content;
  const points = (
    title: string,
    items: NonNullable<typeof content>["findings"],
  ) =>
    items.length > 0 && (
      <section className="space-y-2">
        <h3 className="text-sm font-medium">{title}</h3>
        <ul className="list-disc space-y-2 pl-5 text-sm leading-7">
          {items.map((item, i) => (
            <li key={i}>
              {item.text}
              {onNavigate &&
                !data?.stale &&
                item.blockIds.map((block) => {
                  const source = data?.sources?.find(
                    (s) => s.blockId === block,
                  );
                  return (
                    source && (
                      <Button
                        key={block}
                        variant="ghost"
                        size="xs"
                        className="ml-1"
                        onClick={() => void navigate(source.location)}
                        aria-label={`查看${title}的原文`}
                      >
                        <BookOpen className="size-3" />
                        {source.location.type === "pdf"
                          ? `第 ${source.location.page} 页`
                          : source.label || "原文"}
                      </Button>
                    )
                  );
                })}
            </li>
          ))}
        </ul>
      </section>
    );
  return (
    <Dialog
      open={!!doc}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BookOpen className="size-5" />
            文档概要
          </DialogTitle>
          <DialogDescription className="truncate">
            {doc?.title}
          </DialogDescription>
        </DialogHeader>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        {!data && !error && (
          <p className="text-sm text-muted-foreground">正在读取概要…</p>
        )}
        {data && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p role="status" className="text-xs text-muted-foreground">
                {data.stale
                  ? "原文已更新，旧概要仅供参考"
                  : labels[data.status]}
                {data.totalPassages > 0 &&
                  ` · 覆盖 ${data.compiledPassages}/${data.totalPassages} 段`}
              </p>
              {running ? (
                <Button
                  variant="outline"
                  size="sm"
                  disabled={busy}
                  onClick={() => void cancel()}
                >
                  <Square />
                  取消
                </Button>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  disabled={busy}
                  onClick={() => void generate()}
                >
                  <RefreshCw />
                  {content ? "重新生成" : "生成概要"}
                </Button>
              )}
            </div>
            {data.error && (
              <p className="text-sm text-muted-foreground">{data.error}</p>
            )}
            {data.coverage.missingRanges?.length > 0 && (
              <p className="text-xs text-muted-foreground">
                存在未解析的原文范围，概要不代表完整文档。
              </p>
            )}
            {content && (
              <div className="space-y-5">
                {(() => {
                  const blocks = parseStructuredSummary(content.summary);
                  return blocks.length > 1 || blocks[0]?.heading ? (
                    <div className="space-y-3">
                      {blocks.map((block, idx) => (
                        <div
                          key={idx}
                          className="rounded-md border bg-muted/20 p-3 text-sm leading-7"
                        >
                          {block.heading && (
                            <h4 className="mb-1 text-xs font-semibold tracking-wide text-foreground/90">
                              【{block.heading}】
                            </h4>
                          )}
                          <p className="whitespace-pre-wrap">{block.body}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="whitespace-pre-wrap text-sm leading-7">
                      {content.summary}
                    </p>
                  );
                })()}
                {points("主要内容", content.findings)}
                {points("限制与适用条件", content.limitations)}
                {content.terms.length > 0 && (
                  <section>
                    <h3 className="mb-2 text-sm font-medium">原文术语</h3>
                    <p className="text-sm leading-7 text-muted-foreground">
                      {content.terms.join(" · ")}
                    </p>
                  </section>
                )}
              </div>
            )}
            <section className="space-y-3 border-t pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="size-4 text-muted-foreground" />
                  <h3 className="text-sm font-medium">经管精读结构化卡片</h3>
                  {econCard && (
                    <Badge variant="secondary">{econCard.paradigmLabel}</Badge>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {econCard && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => void saveCardNote()}
                      disabled={noteSaved}
                    >
                      {noteSaved ? <Check /> : <NotebookPen />}
                      {noteSaved ? "已写入论文笔记" : "写入论文笔记"}
                    </Button>
                  )}
                  {econBusy ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => econAbort.current?.abort()}
                    >
                      <Square />
                      停止精读卡
                    </Button>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => void runEconCard()}
                    >
                      <Sparkles />
                      {econCard ? "刷新精读卡" : "生成经管精读卡"}
                    </Button>
                  )}
                </div>
              </div>
              {!econCard && !econBusy && !econError && (
                <p className="text-xs leading-5 text-muted-foreground">
                  自动识别实证研究（数据样本 / 核心变量 / DID·IV·RDD 识别策略 /
                  基准结论与机制异质性）或理论建模（参与人与环境 / 信息结构与时序
                  Timing / 核心均衡命题直觉 / 比较静态），生成审稿级精读卡片。
                </p>
              )}
              {econBusy && (
                <p role="status" className="text-xs text-muted-foreground">
                  {econProgress || "正在生成经管精读结构化卡片…"}
                </p>
              )}
              {econError && (
                <p role="alert" className="text-xs text-destructive">
                  {econError}
                </p>
              )}
              {econCard && (
                <div className="space-y-3">
                  {econCard.oneLineTakeaway && (
                    <div className="rounded-md border bg-muted/30 px-3 py-2.5 text-sm leading-6 font-medium">
                      {econCard.oneLineTakeaway}
                    </div>
                  )}
                  <div className="grid gap-3">
                    {econCard.sections.map((sec, idx) => (
                      <div
                        key={idx}
                        className="rounded-md border p-3 text-sm leading-6"
                      >
                        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                          <h4 className="text-xs font-semibold text-foreground/90">
                            {sec.title}
                          </h4>
                          {onNavigate &&
                            doc?.type === "pdf" &&
                            sec.pages &&
                            sec.pages.length > 0 && (
                              <div className="flex flex-wrap gap-1">
                                {sec.pages.slice(0, 4).map((page) => (
                                  <Button
                                    key={page}
                                    variant="ghost"
                                    size="xs"
                                    onClick={() => {
                                      void onNavigate({ type: "pdf", page });
                                      onClose();
                                    }}
                                  >
                                    <BookOpen className="size-3" />第 {page} 页
                                  </Button>
                                ))}
                              </div>
                            )}
                        </div>
                        <p className="whitespace-pre-wrap text-muted-foreground">
                          {sec.body}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
            {data.sections.length > 1 && (
              <section className="space-y-3 border-t pt-4">
                <h3 className="text-sm font-medium">分段提要</h3>
                {data.sections.map((section) => (
                  <details
                    key={section.key}
                    className="rounded-md border p-3 text-sm"
                  >
                    <summary className="cursor-pointer">
                      {section.title}
                    </summary>
                    <p className="mt-3 whitespace-pre-wrap leading-7">
                      {section.content.summary}
                    </p>
                    {onNavigate && !data.stale && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="mt-2"
                        onClick={() => void navigate(section.location)}
                      >
                        <ArrowUpRight />
                        阅读原文
                      </Button>
                    )}
                  </details>
                ))}
              </section>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
