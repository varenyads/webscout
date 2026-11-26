"use client";

import { motion } from "framer-motion";
import { Check, Copy, Download, RotateCw } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { copyToClipboard, downloadFile, toCsv, toMarkdown } from "@/lib/export";
import type { ResearchResult } from "@/lib/types";
import { formatDuration } from "@/lib/utils";

export function ResultsHeader({
  result,
  demo,
  onRerun,
}: {
  result: ResearchResult;
  demo?: boolean;
  onRerun: () => void;
}): React.JSX.Element {
  const [copied, setCopied] = useState(false);

  const copy = async (): Promise<void> => {
    try {
      await copyToClipboard(toMarkdown(result));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const slug = result.query
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 40) || "research";

  return (
    <div className="relative overflow-hidden rounded-3xl border border-line bg-surface p-6 shadow-soft md:p-10">
      <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-accent opacity-20 blur-[80px]" />
      <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-accent">Research complete</span>
            {demo && <Badge variant="warning">Demo data</Badge>}
          </div>
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="max-w-3xl text-balance font-display text-3xl font-extrabold leading-tight sm:text-4xl md:text-5xl"
          >
            {result.query}
          </motion.h1>
          <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
            <span>{result.items.length} sources compared</span>
            <span aria-hidden="true">·</span>
            <span>{result.criteria.length} criteria</span>
            <span aria-hidden="true">·</span>
            <span>{formatDuration(result.elapsed_ms)}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => void copy()} className="gap-2">
            {copied ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied" : "Copy as Markdown"}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => downloadFile(`${slug}.csv`, toCsv(result), "text/csv;charset=utf-8")}
            className="gap-2"
          >
            <Download className="h-3.5 w-3.5" /> Download CSV
          </Button>
          <button
            type="button"
            onClick={onRerun}
            aria-label="Re-run this research"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-accent-gradient text-accent-fg shadow-glow transition-transform hover:scale-105"
          >
            <RotateCw className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
