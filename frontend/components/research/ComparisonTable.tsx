import { Crown, ExternalLink } from "lucide-react";
import { Favicon } from "@/components/ui/favicon";
import type { ResearchResult } from "@/lib/types";
import { cn, getDomain } from "@/lib/utils";

export function ComparisonTable({ result }: { result: ResearchResult }): React.JSX.Element {
  const winnerIndex = result.items.findIndex(
    (item) => item.name.toLowerCase() === result.recommendation.winner.toLowerCase(),
  );

  return (
    <div className="overflow-hidden rounded-3xl border border-line bg-surface shadow-soft">
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <div>
          <h2 className="font-display text-lg font-bold">Side-by-side comparison</h2>
          <p className="mt-0.5 text-xs text-muted">Tap a source chip to open the supporting page.</p>
        </div>
        <span className="hidden text-[11px] text-muted sm:block">Scroll horizontally →</span>
      </div>

      <div className="mask-fade-x overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-line">
              <th
                scope="col"
                className="sticky left-0 top-0 z-30 min-w-[150px] bg-surface px-5 py-4 text-[11px] font-bold uppercase tracking-wider text-muted"
              >
                Criterion
              </th>
              {result.items.map((item, index) => (
                <th
                  key={item.name + index}
                  scope="col"
                  className={cn(
                    "sticky top-0 z-20 min-w-[190px] border-l border-line px-5 py-4 align-bottom",
                    index === winnerIndex ? "bg-accent-soft" : "bg-surface",
                  )}
                >
                  <span className="flex items-center gap-2">
                    <Favicon url={item.source_url} size={20} />
                    <span className="truncate font-display text-xs font-bold">{item.name}</span>
                    {index === winnerIndex && <Crown className="h-3.5 w-3.5 shrink-0 text-accent" />}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {result.criteria.map((criterion, rowIndex) => (
              <tr key={criterion} className="border-b border-line last:border-0">
                <th
                  scope="row"
                  className="sticky left-0 z-10 bg-surface px-5 py-4 text-xs font-semibold text-fg"
                >
                  {criterion}
                </th>
                {result.items.map((item, index) => (
                  <td
                    key={item.name + index}
                    className={cn(
                      "border-l border-line px-5 py-4 text-xs text-fg/85",
                      rowIndex % 2 === 1 && "bg-elevated/25",
                      index === winnerIndex && "bg-accent-soft/50",
                    )}
                  >
                    <span className="font-medium">{item.values[criterion] ?? "—"}</span>
                    {item.source_url && (
                      <a
                        href={item.source_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ml-1.5 inline-flex items-center rounded-full bg-accent-soft px-1.5 py-0.5 align-super text-[9px] font-bold text-accent hover:bg-accent hover:text-accent-fg"
                        aria-label={`Source for ${item.name}: ${criterion}`}
                      >
                        src <ExternalLink className="h-2 w-2" />
                      </a>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
