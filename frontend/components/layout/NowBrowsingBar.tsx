"use client";

import { ArrowUpRight, CircleStop, Compass, Radio } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useResearch } from "@/hooks/useResearch";
import { Button } from "@/components/ui/button";
import { Favicon } from "@/components/ui/favicon";
import type { ResearchStage } from "@/lib/types";
import { getDomain } from "@/lib/utils";

const STAGE_LABEL: Record<ResearchStage, string> = {
  idle: "Ready when you are",
  navigating: "Navigating sites",
  extracting: "Extracting content",
  analysing: "Analysing with AI",
  compiling: "Compiling results",
};

export function NowBrowsingBar(): React.JSX.Element {
  const router = useRouter();
  const { status, stage, urls, result, cancel } = useResearch();
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (status !== "loading" || urls.length === 0) return;
    const timer = setInterval(() => setActiveIndex((value) => (value + 1) % urls.length), 700);
    return () => clearInterval(timer);
  }, [status, urls]);

  const activeUrl = urls[activeIndex] ?? urls[0] ?? "";
  const isLoading = status === "loading";

  if (status === "idle") {
    return (
      <div className="hidden h-16 shrink-0 items-center gap-3 border-t border-line bg-surface px-6 text-xs text-muted md:flex">
        <Compass className="h-4 w-4 text-accent" />
        <span>WebScout is standing by. Open a new research to begin.</span>
      </div>
    );
  }

  return (
    <div className="relative hidden h-16 shrink-0 items-center gap-3 border-t border-line bg-surface px-4 md:flex md:px-6">
      {isLoading && (
        <div className="absolute inset-x-0 top-0 h-[2px] overflow-hidden bg-accent-soft">
          <div className="h-full w-1/3 bg-accent-gradient animate-indeterminate" />
        </div>
      )}

      <Favicon url={isLoading ? activeUrl : (result?.recommendation.source_urls[0] ?? "")} size={34} />

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate text-sm font-semibold">
            {isLoading ? getDomain(activeUrl) : "Last research"}
          </span>
          {isLoading && <Radio className="h-3.5 w-3.5 shrink-0 animate-pulse-ring text-accent" />}
        </div>
        <p aria-live="polite" className="truncate text-[11px] text-muted">
          {isLoading ? STAGE_LABEL[stage] : (result?.recommendation.winner ?? "No result yet")}
        </p>
      </div>

      {isLoading ? (
        <Button variant="outline" size="sm" onClick={cancel} className="gap-1.5">
          <CircleStop className="h-3.5 w-3.5" /> Cancel
        </Button>
      ) : (
        <Button variant="secondary" size="sm" onClick={() => router.push("/research")} className="gap-1.5">
          Reopen <ArrowUpRight className="h-3.5 w-3.5" />
        </Button>
      )}
    </div>
  );
}
