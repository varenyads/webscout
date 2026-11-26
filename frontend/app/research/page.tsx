"use client";

import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { BrowsingWindow } from "@/components/research/BrowsingWindow";
import { EmptyState } from "@/components/research/EmptyState";
import { ErrorBanner } from "@/components/research/ErrorBanner";
import { ProgressStepper } from "@/components/research/ProgressStepper";
import { ResultsView } from "@/components/research/ResultsView";
import { Skeleton } from "@/components/ui/skeleton";
import { useResearch } from "@/hooks/useResearch";
import type { SourceStatus } from "@/lib/types";
import { getDomain, truncate } from "@/lib/utils";

function LoadingSkeletons(): React.JSX.Element {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {[0, 1, 2].map((index) => (
        <div key={index} className="rounded-3xl border border-line bg-surface p-6">
          <div className="mb-6 flex items-center gap-3">
            <Skeleton className="h-12 w-12 rounded-2xl" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
          <div className="space-y-3">
            {[0, 1, 2, 3].map((line) => (
              <Skeleton key={line} className="h-3 w-full" />
            ))}
          </div>
          <Skeleton className="mt-6 h-10 w-full rounded-2xl" />
        </div>
      ))}
    </div>
  );
}

export default function ResearchPage(): React.JSX.Element {
  const router = useRouter();
  const { status, stage, query, urls, result, error, run } = useResearch();

  const retry = (): void => {
    if (query && urls.length > 0) void run({ query, urls });
    else router.push("/#research-form");
  };

  if (status === "loading") {
    const chips: SourceStatus[] = urls.map((url) => ({
      url,
      title: getDomain(url),
      status: "ok",
      error: null,
    }));
    return (
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 md:px-8 md:py-10">
        <div>
          <p className="mb-2 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-accent">
            <Loader2 className="h-3.5 w-3.5 animate-spin" /> Live research
          </p>
          <h1 className="max-w-3xl text-balance font-display text-2xl font-extrabold sm:text-3xl">
            {query || "Reading your tabs…"}
          </h1>
        </div>
        <BrowsingWindow urls={urls} stage={stage} />
        <ProgressStepper stage={stage} status={status} sources={chips} />
        <LoadingSkeletons />
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="mx-auto max-w-4xl space-y-6 px-4 py-10 md:px-8">
        <ErrorBanner
          title={error === "Research cancelled." ? "Research cancelled" : "Research couldn't finish"}
          message={
            error ??
            "The research service could not be reached. Check the backend or try again in a moment."
          }
          onRetry={retry}
        />
        <EmptyState
          title="Nothing was compiled"
          description={
            query
              ? `Your question was "${truncate(query, 90)}". You can retry it or start a new one.`
              : "Start a new research to compare sources."
          }
          actionLabel="New research"
          actionHref="/#research-form"
        />
      </div>
    );
  }

  if (status === "success" && result) {
    return <ResultsView result={result} demo={result.demo} onRerun={retry} />;
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 md:px-8">
      <EmptyState
        title="No research yet"
        description="Enter a question and the sites you want compared. WebScout will open each tab and build a cited comparison here."
        actionLabel="Start your first research"
        actionHref="/#research-form"
      />
    </div>
  );
}
