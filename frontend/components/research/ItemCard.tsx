"use client";

import { motion } from "framer-motion";
import { Check, Copy, Crown, ExternalLink, Minus, Plus } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Favicon } from "@/components/ui/favicon";
import { copyToClipboard } from "@/lib/export";
import type { ComparisonItem } from "@/lib/types";
import { cn, getDomain } from "@/lib/utils";

export function ItemCard({
  item,
  criteria,
  winner,
}: {
  item: ComparisonItem;
  criteria: string[];
  winner: boolean;
}): React.JSX.Element {
  const [copied, setCopied] = useState(false);
  const shown = criteria.slice(0, 5);

  const copy = async (): Promise<void> => {
    await copyToClipboard(
      `${item.name}\n${shown.map((key) => `${key}: ${item.values[key] ?? "—"}`).join("\n")}\nSource: ${item.source_url}`,
    );
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <motion.article
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2 }}
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-3xl border bg-surface p-6 shadow-soft",
        winner ? "border-accent/60 shadow-glow" : "border-line",
      )}
    >
      {winner && (
        <span className="absolute right-5 top-5 z-10 inline-flex items-center gap-1 rounded-full bg-accent-gradient px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-accent-fg">
          <Crown className="h-3 w-3" /> Winner
        </span>
      )}

      <div className="mb-5 flex items-center gap-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-accent-soft">
          <Favicon url={item.source_url} size={28} />
        </span>
        <div className="min-w-0 pr-14">
          <h3 className="truncate font-display text-lg font-bold">{item.name}</h3>
          <p className="truncate text-[11px] text-muted">{getDomain(item.source_url)}</p>
        </div>
      </div>

      <dl className="mb-5 space-y-2.5">
        {shown.map((criterion) => (
          <div key={criterion} className="flex items-baseline justify-between gap-3 border-b border-line pb-2 last:border-0">
            <dt className="shrink-0 text-[11px] uppercase tracking-wide text-muted">{criterion}</dt>
            <dd className="text-right text-xs font-semibold text-fg">{item.values[criterion] ?? "—"}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-auto space-y-3">
        {item.pros.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {item.pros.map((pro, index) => (
              <Badge key={index} variant="success" className="gap-1">
                <Plus className="h-2.5 w-2.5" /> {pro}
              </Badge>
            ))}
          </div>
        )}
        {item.cons.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {item.cons.map((con, index) => (
              <Badge key={index} variant="danger" className="gap-1">
                <Minus className="h-2.5 w-2.5" /> {con}
              </Badge>
            ))}
          </div>
        )}
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-line pt-4">
        <a
          href={item.source_url || "#"}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-accent hover:underline"
        >
          Visit source <ExternalLink className="h-3.5 w-3.5" />
        </a>
        <div className="flex items-center gap-1 opacity-0 transition-opacity duration-150 focus-within:opacity-100 group-hover:opacity-100">
          <button
            type="button"
            onClick={() => void copy()}
            aria-label={`Copy details for ${item.name}`}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-elevated text-muted hover:text-fg"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>
    </motion.article>
  );
}
