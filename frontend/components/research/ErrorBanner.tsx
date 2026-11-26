"use client";

import { AlertTriangle, RefreshCw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function ErrorBanner({
  title,
  message,
  onRetry,
  onDismiss,
  tone = "danger",
}: {
  title: string;
  message: string;
  onRetry?: () => void;
  onDismiss?: () => void;
  tone?: "danger" | "warning";
}): React.JSX.Element {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col gap-4 rounded-2xl border p-5 sm:flex-row sm:items-center sm:justify-between",
        tone === "danger" ? "border-danger/30 bg-danger-soft" : "border-warning/30 bg-warning-soft",
      )}
    >
      <div className="flex items-start gap-3">
        <AlertTriangle className={cn("mt-0.5 h-5 w-5 shrink-0", tone === "danger" ? "text-danger" : "text-warning")} />
        <div>
          <p className={cn("font-display text-sm font-bold", tone === "danger" ? "text-danger" : "text-warning")}>
            {title}
          </p>
          <p className="mt-1 text-sm leading-relaxed text-fg/80">{message}</p>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {onRetry && (
          <Button variant="outline" size="sm" onClick={onRetry} className="gap-2">
            <RefreshCw className="h-3.5 w-3.5" /> Retry
          </Button>
        )}
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss message"
            className="flex h-9 w-9 items-center justify-center rounded-full text-muted hover:bg-elevated hover:text-fg"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}
