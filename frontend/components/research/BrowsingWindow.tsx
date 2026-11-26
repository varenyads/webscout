"use client";

import { Lock, RotateCw, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Favicon } from "@/components/ui/favicon";
import type { ResearchStage } from "@/lib/types";
import { cn, getDomain } from "@/lib/utils";

const STAGE_LABEL: Record<ResearchStage, string> = {
  idle: "Preparing",
  navigating: "Navigating",
  extracting: "Extracting",
  analysing: "Analysing",
  compiling: "Compiling",
};

const LINE_WIDTHS = ["92%", "78%", "85%", "64%", "88%", "71%", "95%", "58%", "82%", "76%"];

export function BrowsingWindow({ urls, stage }: { urls: string[]; stage: ResearchStage }): React.JSX.Element {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (urls.length < 2) return;
    const timer = setInterval(() => setActive((value) => (value + 1) % urls.length), 800);
    return () => clearInterval(timer);
  }, [urls]);

  const activeUrl = urls[active] ?? urls[0] ?? "";

  return (
    <div className="overflow-hidden rounded-3xl border border-line bg-surface shadow-soft">
      <div className="relative h-[2px] overflow-hidden bg-accent-soft">
        <div className="h-full w-1/3 bg-accent-gradient animate-indeterminate" />
      </div>

      <div className="flex h-12 items-center gap-3 border-b border-line bg-elevated/60 px-4">
        <div className="flex gap-1.5" aria-hidden="true">
          <span className="h-3 w-3 rounded-full bg-danger/70" />
          <span className="h-3 w-3 rounded-full bg-warning/70" />
          <span className="h-3 w-3 rounded-full bg-success/70" />
        </div>
        <div className="no-scrollbar mx-auto flex max-w-[70%] items-center gap-1 overflow-x-auto">
          {urls.map((url, index) => (
            <div
              key={url + index}
              className={cn(
                "flex h-8 max-w-[140px] shrink-0 items-center gap-2 rounded-t-lg border-b-2 px-2.5",
                index === active ? "border-accent bg-surface text-fg" : "border-transparent text-muted",
              )}
            >
              <Favicon url={url} size={14} />
              <span className="truncate text-[11px]">{getDomain(url)}</span>
            </div>
          ))}
        </div>
        <button type="button" aria-label="Browser options" className="text-muted hover:text-fg">
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex h-11 items-center gap-3 border-b border-line px-4">
        <RotateCw className="h-3.5 w-3.5 animate-spin text-accent" aria-hidden="true" />
        <div className="flex min-w-0 flex-1 items-center gap-2 rounded-full bg-elevated px-3 py-1.5">
          <Lock className="h-3 w-3 shrink-0 text-muted" aria-hidden="true" />
          <span className="truncate font-mono text-[11px] text-muted">{activeUrl || "about:blank"}</span>
        </div>
        <span className="shrink-0 rounded-full bg-accent-soft px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-accent">
          {STAGE_LABEL[stage]}
        </span>
      </div>

      <div className="relative h-[320px] overflow-hidden bg-surface px-6 py-8 sm:h-[380px] sm:px-10">
        <div className="mx-auto max-w-2xl space-y-4 opacity-70">
          <div className="shimmer h-6 w-1/2 rounded-lg bg-elevated" />
          <div className="shimmer h-3 w-1/3 rounded bg-elevated" />
          <div className="mt-8 space-y-3">
            {LINE_WIDTHS.map((width, index) => (
              <div key={index} className="shimmer h-3 rounded bg-elevated" style={{ width }} />
            ))}
          </div>
          <div className="mt-8 grid grid-cols-3 gap-3">
            <div className="shimmer h-20 rounded-2xl bg-elevated" />
            <div className="shimmer h-20 rounded-2xl bg-elevated" />
            <div className="shimmer h-20 rounded-2xl bg-elevated" />
          </div>
        </div>
        <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-accent-soft to-transparent animate-scan" />
      </div>
    </div>
  );
}
