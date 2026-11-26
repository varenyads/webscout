"use client";

import { AlertTriangle, X } from "lucide-react";
import { useState } from "react";
import { ComparisonTable } from "@/components/research/ComparisonTable";
import { ErrorBanner } from "@/components/research/ErrorBanner";
import { ItemCard } from "@/components/research/ItemCard";
import { RecommendationCard } from "@/components/research/RecommendationCard";
import { ResultsHeader } from "@/components/research/ResultsHeader";
import { SourcesList } from "@/components/research/SourcesList";
import type { ResearchResult } from "@/lib/types";

export function ResultsView({
  result,
  demo,
  onRerun,
}: {
  result: ResearchResult;
  demo?: boolean;
  onRerun: () => void;
}): React.JSX.Element {
  const [warningDismissed, setWarningDismissed] = useState(false);
  const failed = result.sources.filter((source) => source.status === "failed");
  const showWarning = failed.length > 0 && !warningDismissed;

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 md:px-8 md:py-10">
      <ResultsHeader result={result} demo={demo} onRerun={onRerun} />

      {showWarning && (
        <ErrorBanner
          tone="warning"
          title={`${failed.length} of ${result.sources.length} sites couldn't be read`}
          message="The comparison below uses the sources that were read successfully. Failed sites are listed at the bottom."
          onDismiss={() => setWarningDismissed(true)}
        />
      )}

      <section className="rounded-3xl border border-line bg-surface/60 p-5 md:p-7">
        <h2 className="mb-3 font-display text-xl font-bold">The short version</h2>
        <p className="max-w-4xl text-sm leading-7 text-fg/85 md:text-base">{result.summary}</p>
      </section>

      <section aria-labelledby="recommendation-heading">
        <h2 id="recommendation-heading" className="sr-only">
          Recommendation
        </h2>
        <RecommendationCard recommendation={result.recommendation} />
      </section>

      <section aria-labelledby="items-heading">
        <div className="mb-5 flex items-center justify-between gap-4">
          <div>
            <h2 id="items-heading" className="font-display text-2xl font-extrabold">
              What each source says
            </h2>
            <p className="mt-1 text-xs text-muted">Cards are ordered by source. The winner is highlighted.</p>
          </div>
          {failed.length > 0 && (
            <span className="hidden items-center gap-1.5 text-xs text-warning sm:flex">
              <AlertTriangle className="h-3.5 w-3.5" /> Partial results
            </span>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {result.items.map((item, index) => (
            <ItemCard
              key={item.name + index}
              item={item}
              criteria={result.criteria}
              winner={item.name.toLowerCase() === result.recommendation.winner.toLowerCase()}
            />
          ))}
        </div>
      </section>

      <ComparisonTable result={result} />
      <SourcesList sources={result.sources} />

      <p className="pb-4 text-center text-[11px] text-muted">
        AI comparisons can be wrong. Check the linked sources before making a decision.
      </p>
    </div>
  );
}
