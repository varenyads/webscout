"use client";

import { motion } from "framer-motion";
import { Play, Trash2 } from "lucide-react";
import { useState } from "react";
import { ConfirmDialog } from "@/components/history/ConfirmDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Favicon } from "@/components/ui/favicon";
import type { HistoryEntry } from "@/lib/types";
import { formatDate, truncate } from "@/lib/utils";

export function HistoryGrid({
  entries,
  onOpen,
  onDelete,
  onClear,
}: {
  entries: HistoryEntry[];
  onOpen: (entry: HistoryEntry) => void;
  onDelete: (id: string) => void;
  onClear: () => void;
}): React.JSX.Element {
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
            {entries.length} saved {entries.length === 1 ? "search" : "searches"}
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          disabled={entries.length === 0}
          onClick={() => setConfirmOpen(true)}
          className="gap-2"
        >
          <Trash2 className="h-3.5 w-3.5" /> Clear all
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {entries.map((entry, index) => (
          <motion.article
            key={entry.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: Math.min(index * 0.04, 0.24) }}
            whileHover={{ y: -3 }}
            role="button"
            tabIndex={0}
            aria-label={`Reopen research: ${entry.query}`}
            onClick={() => onOpen(entry)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onOpen(entry);
              }
            }}
            className="group relative flex min-h-[190px] cursor-pointer flex-col rounded-3xl border border-line bg-surface p-6 shadow-soft transition-colors hover:border-accent/50"
          >
            <div className="mb-5 flex items-start justify-between gap-3">
              <div className="flex -space-x-2">
                {entry.result.sources.slice(0, 4).map((source, position) => (
                  <span key={source.url + position} className="rounded-full ring-2 ring-surface">
                    <Favicon url={source.url} size={34} />
                  </span>
                ))}
              </div>
              <span className="text-[11px] text-muted">{formatDate(entry.createdAt)}</span>
            </div>

            <h3 className="line-clamp-3 font-display text-base font-bold leading-snug">{entry.query}</h3>

            <div className="mt-auto flex items-center justify-between gap-2 pt-5">
              <Badge variant="default" className="max-w-[190px] truncate">
                Top pick: {entry.result.recommendation.winner}
              </Badge>
              {entry.demo && <Badge variant="warning">Demo</Badge>}
            </div>

            <div className="absolute inset-0 flex items-center justify-center gap-3 rounded-3xl bg-bg/70 opacity-0 backdrop-blur-[2px] transition-opacity duration-150 focus-within:opacity-100 group-hover:opacity-100">
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  onOpen(entry);
                }}
                aria-label={`Reopen ${truncate(entry.query, 40)}`}
                className="flex h-14 w-14 items-center justify-center rounded-full bg-accent-gradient text-accent-fg shadow-glow transition-transform hover:scale-105"
              >
                <Play className="ml-0.5 h-5 w-5 fill-current" />
              </button>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  onDelete(entry.id);
                }}
                aria-label={`Delete research: ${truncate(entry.query, 40)}`}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface text-muted transition-colors hover:border-danger hover:text-danger"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </motion.article>
        ))}
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Clear your library?"
        description="All saved searches on this device will be removed. This cannot be undone."
        confirmLabel="Clear all"
        onConfirm={onClear}
      />
    </div>
  );
}
