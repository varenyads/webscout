"use client";

import { AlertCircle, Check, ChevronDown, ExternalLink } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Favicon } from "@/components/ui/favicon";
import type { SourceStatus } from "@/lib/types";
import { cn, getDomain } from "@/lib/utils";

export function SourcesList({ sources }: { sources: SourceStatus[] }): React.JSX.Element {
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <div className="overflow-hidden rounded-3xl border border-line bg-surface shadow-soft">
      <div className="border-b border-line px-5 py-4">
        <h2 className="font-display text-lg font-bold">Sources</h2>
        <p className="mt-0.5 text-xs text-muted">Every page WebScout opened, with its read status.</p>
      </div>
      <ul>
        {sources.map((source, index) => {
          const failed = source.status === "failed";
          const isOpen = expanded === source.url + index;
          return (
            <li key={source.url + index} className={cn("border-b border-line last:border-0", failed && "bg-warning-soft/25")}>
              <div className="flex items-center gap-3 px-4 py-3 sm:px-5">
                <span className="w-5 shrink-0 text-center text-[11px] tabular-nums text-muted">{index + 1}</span>
                <Favicon url={source.url} size={32} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{source.title || getDomain(source.url)}</p>
                  <p className="truncate text-[11px] text-muted">{getDomain(source.url)}</p>
                </div>
                <Badge variant={failed ? "danger" : "success"} className="shrink-0 gap-1">
                  {failed ? <AlertCircle className="h-3 w-3" /> : <Check className="h-3 w-3" />}
                  <span className="hidden sm:inline">{failed ? "failed" : "read"}</span>
                </Badge>
                {source.url && (
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open ${getDomain(source.url)}`}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted hover:bg-elevated hover:text-accent"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                )}
                {failed && source.error && (
                  <button
                    type="button"
                    onClick={() => setExpanded(isOpen ? null : source.url + index)}
                    aria-expanded={isOpen}
                    aria-label="Show failure reason"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted hover:bg-elevated hover:text-fg"
                  >
                    <ChevronDown className={cn("h-4 w-4 transition-transform", isOpen && "rotate-180")} />
                  </button>
                )}
              </div>
              {failed && isOpen && source.error && (
                <p className="px-5 pb-4 pl-[4.5rem] text-xs text-danger">Reason: {source.error}</p>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
