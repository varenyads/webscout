"use client";

import { ArrowRight, Search } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export function AddressBarInput({
  value,
  onChange,
  onSubmit,
  disabled,
  invalid,
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  disabled: boolean;
  invalid: boolean;
}): React.JSX.Element {
  return (
    <div
      className={cn(
        "group flex items-start gap-3 rounded-3xl border bg-elevated/70 p-2 pl-5 transition-all duration-250 ease-smooth",
        "focus-within:border-accent focus-within:ring-4 focus-within:ring-accent/15 focus-within:shadow-glow",
        invalid ? "border-danger/60" : "border-line",
      )}
    >
      <Search className="mt-4 h-5 w-5 shrink-0 text-muted group-focus-within:text-accent" aria-hidden="true" />
      <label htmlFor="research-query" className="sr-only">
        What would you like to research?
      </label>
      <Textarea
        id="research-query"
        rows={2}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
            event.preventDefault();
            onSubmit();
          }
        }}
        placeholder="Ask a question, e.g. Compare the best laptops under ₹70,000 for coding…"
        aria-invalid={invalid}
        aria-describedby={invalid ? "query-error" : "query-hint"}
        className="min-h-[68px] flex-1 border-0 bg-transparent px-0 py-3 text-base focus-visible:ring-0 focus-visible:ring-offset-0 md:text-lg"
      />
      <button
        type="button"
        onClick={onSubmit}
        disabled={disabled}
        aria-label="Start research"
        className="mt-1 flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-accent-gradient text-accent-fg shadow-glow transition-transform duration-150 ease-smooth hover:scale-105 active:scale-95 disabled:scale-100 disabled:opacity-40"
      >
        <ArrowRight className="h-5 w-5" strokeWidth={2.4} />
      </button>
    </div>
  );
}
