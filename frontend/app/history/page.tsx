"use client";

import { History } from "lucide-react";
import { useRouter } from "next/navigation";
import { Footer } from "@/components/layout/Footer";
import { HistoryGrid } from "@/components/history/HistoryGrid";
import { EmptyState } from "@/components/research/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";
import { useHistory } from "@/hooks/useHistory";
import { useResearch } from "@/hooks/useResearch";

export default function HistoryPage(): React.JSX.Element {
  const router = useRouter();
  const { entries, ready, remove, clear } = useHistory();
  const { openFromHistory } = useResearch();

  const open = (id: string): void => {
    const entry = entries.find((item) => item.id === id);
    if (!entry) return;
    openFromHistory(entry);
    router.push("/research");
  };

  return (
    <>
      <div className="mx-auto max-w-7xl px-4 py-10 md:px-8 md:py-14">
        <div className="mb-10">
          <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.18em] text-accent">Your library</p>
          <h1 className="font-display text-4xl font-extrabold sm:text-5xl">Past research, one click away.</h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted">
            Every comparison you run is saved on this device only. Reopen it to inspect the table, sources,
            and recommendation again.
          </p>
        </div>

        {!ready ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {[0, 1, 2].map((index) => (
              <Skeleton key={index} className="h-48 rounded-3xl" />
            ))}
          </div>
        ) : entries.length === 0 ? (
          <EmptyState
            icon={History}
            title="Your library is empty"
            description="Research you run will collect here — with the query, winning pick, and source stack ready to revisit."
            actionLabel="Start researching"
            actionHref="/#research-form"
          />
        ) : (
          <HistoryGrid
            entries={entries}
            onOpen={(entry) => open(entry.id)}
            onDelete={remove}
            onClear={clear}
          />
        )}
      </div>
      <Footer />
    </>
  );
}
