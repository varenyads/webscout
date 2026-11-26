"use client";

import { Check, Circle, GitCompareArrows, Globe2, ScanSearch, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Favicon } from "@/components/ui/favicon";
import type { ResearchStage, ResearchStatus, SourceStatus } from "@/lib/types";
import { cn, getDomain } from "@/lib/utils";

const STAGES = [
  { key: "navigating", label: "Navigating", icon: Globe2 },
  { key: "extracting", label: "Extracting", icon: ScanSearch },
  { key: "analysing", label: "Analysing", icon: Sparkles },
  { key: "compiling", label: "Compiling", icon: GitCompareArrows },
] as const;

export function ProgressStepper({
  stage,
  status,
  sources,
}: {
  stage: ResearchStage;
  status: ResearchStatus;
  sources: SourceStatus[];
}): React.JSX.Element {
  const current = STAGES.findIndex((item) => item.key === stage);

  return (
    <div className="rounded-3xl border border-line bg-surface p-6" aria-live="polite">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {STAGES.map(({ key, label, icon: Icon }, index) => {
          const done = status === "success" || (status === "loading" && index < current);
          const active = status === "loading" && index === current;
          return (
            <div key={key} className="flex items-center gap-3">
              <span
                className={cn(
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors duration-250",
                  done && "border-success/40 bg-success-soft text-success",
                  active && "border-accent/50 bg-accent-soft text-accent shadow-glow animate-pulse-ring",
                  !done && !active && "border-line bg-elevated text-muted",
                )}
              >
                {done ? <Check className="h-4 w-4" strokeWidth={2.5} /> : <Icon className="h-4 w-4" />}
              </span>
              <div className="min-w-0">
                <p className={cn("text-sm font-semibold", active ? "text-accent" : done ? "text-fg" : "text-muted")}>
                  {label}
                </p>
                <p className="text-[11px] text-muted">
                  {done ? "Complete" : active ? "In progress" : "Queued"}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {sources.length > 0 && (
        <div className="mt-6 flex flex-wrap gap-2 border-t border-line pt-5">
          {sources.map((source, index) => (
            <Badge
              key={source.url + index}
              variant={status === "loading" ? "default" : source.status === "ok" ? "success" : "danger"}
              className="max-w-[220px] gap-1.5 py-1.5"
            >
              <Favicon url={source.url} size={14} />
              <span className="truncate">{getDomain(source.url)}</span>
              {status === "loading" ? (
                <Circle className="h-2.5 w-2.5 animate-pulse fill-current" />
              ) : source.status === "ok" ? (
                <Check className="h-3 w-3" />
              ) : (
                <span className="text-[10px]">failed</span>
              )}
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
