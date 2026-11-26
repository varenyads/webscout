import { Check, Minus, X } from "lucide-react";
import { cn } from "@/lib/utils";

type CellValue = "yes" | "no" | "partial";

const ROWS: Array<{ feature: string; webscout: CellValue; search: CellValue; chatbot: CellValue }> = [
  { feature: "Visits your chosen websites", webscout: "yes", search: "partial", chatbot: "no" },
  { feature: "Structured side-by-side table", webscout: "yes", search: "no", chatbot: "partial" },
  { feature: "Source link for every finding", webscout: "yes", search: "partial", chatbot: "no" },
  { feature: "Tailored recommendation", webscout: "yes", search: "no", chatbot: "yes" },
  { feature: "Works with pages behind your shortlist", webscout: "yes", search: "partial", chatbot: "no" },
];

function Mark({ value }: { value: CellValue }): React.JSX.Element {
  if (value === "yes") {
    return (
      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-success-soft text-success">
        <Check className="h-4 w-4" strokeWidth={2.5} />
        <span className="sr-only">Yes</span>
      </span>
    );
  }
  if (value === "partial") {
    return (
      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-warning-soft text-warning">
        <Minus className="h-4 w-4" strokeWidth={2.5} />
        <span className="sr-only">Partially</span>
      </span>
    );
  }
  return (
    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-elevated text-muted">
      <X className="h-4 w-4" strokeWidth={2.5} />
      <span className="sr-only">No</span>
    </span>
  );
}

export function ComparisonVsOthers(): React.JSX.Element {
  return (
    <section className="border-t border-line px-5 py-16 md:px-10 md:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 text-center">
          <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.18em] text-accent">Why WebScout</p>
          <h2 className="font-display text-3xl font-extrabold sm:text-4xl">A different kind of answer.</h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-muted">
            Search engines find pages. Chatbots recall patterns. WebScout reads the exact sources you chose.
          </p>
        </div>

        <div className="overflow-hidden rounded-3xl border border-line bg-surface shadow-soft">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-elevated/50">
                  <th scope="col" className="sticky left-0 z-10 w-[38%] bg-elevated px-5 py-4 text-xs font-bold uppercase tracking-wider text-muted">
                    Capability
                  </th>
                  <th scope="col" className="relative px-5 py-4 text-center">
                    <span className="inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent-soft px-3 py-1.5 font-display text-sm font-extrabold text-accent">
                      WebScout
                    </span>
                  </th>
                  <th scope="col" className="px-5 py-4 text-center font-semibold text-muted">Search engines</th>
                  <th scope="col" className="px-5 py-4 text-center font-semibold text-muted">AI chatbots</th>
                </tr>
              </thead>
              <tbody>
                {ROWS.map((row, index) => (
                  <tr key={row.feature} className={cn("border-b border-line last:border-0", index % 2 === 1 && "bg-elevated/30")}>
                    <th scope="row" className="sticky left-0 z-10 bg-inherit px-5 py-4 text-left font-medium text-fg">
                      {row.feature}
                    </th>
                    <td className="border-x border-accent/20 bg-accent-soft/40 px-5 py-4 text-center shadow-[inset_0_0_24px_var(--accent-glow)]">
                      <Mark value={row.webscout} />
                    </td>
                    <td className="px-5 py-4 text-center"><Mark value={row.search} /></td>
                    <td className="px-5 py-4 text-center"><Mark value={row.chatbot} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
