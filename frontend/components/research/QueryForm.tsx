"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, LockKeyhole } from "lucide-react";
import { AddressBarInput } from "@/components/research/AddressBarInput";
import { ExampleChips } from "@/components/research/ExampleChips";
import { UrlTabStrip } from "@/components/research/UrlTabStrip";
import { useResearch } from "@/hooks/useResearch";
import type { Example } from "@/lib/examples";
import { isValidHttpUrl } from "@/lib/utils";

export function QueryForm(): React.JSX.Element {
  const router = useRouter();
  const { run, status } = useResearch();
  const [query, setQuery] = useState("");
  const [urls, setUrls] = useState<string[]>([""]);
  const [touched, setTouched] = useState(false);
  const [selectedExample, setSelectedExample] = useState<string | undefined>();

  const queryError = query.trim().length >= 3 ? null : "Use at least 3 characters so WebScout knows what to compare.";
  const urlErrors = urls.map((url) => {
    if (!url.trim()) return "Enter a website URL";
    if (!isValidHttpUrl(url.trim())) return "Use a full http:// or https:// URL";
    return null;
  });
  const valid = !queryError && urls.length > 0 && urls.length <= 5 && urlErrors.every((error) => error === null);

  const submit = (): void => {
    setTouched(true);
    if (!valid || status === "loading") return;
    void run({ query: query.trim(), urls: urls.map((url) => url.trim()) });
    router.push("/research");
  };

  const selectExample = (example: Example): void => {
    setQuery(example.query);
    setUrls([...example.urls]);
    setSelectedExample(example.label);
    setTouched(false);
  };

  return (
    <div id="research-form" className="scroll-mt-24">
      <div className="rounded-3xl border border-line bg-surface/80 p-4 shadow-soft backdrop-blur-xl md:p-5">
        <AddressBarInput
          value={query}
          onChange={(value) => {
            setQuery(value);
            setSelectedExample(undefined);
          }}
          onSubmit={submit}
          disabled={!valid || status === "loading"}
          invalid={touched && Boolean(queryError)}
        />

        {touched && queryError && (
          <p id="query-error" role="alert" className="mt-2 pl-2 text-xs font-medium text-danger">
            {queryError}
          </p>
        )}
        {!touched && (
          <p id="query-hint" className="mt-2 pl-2 text-[11px] text-muted">
            Press <kbd className="rounded border border-line bg-elevated px-1.5 py-0.5">Ctrl</kbd> +{" "}
            <kbd className="rounded border border-line bg-elevated px-1.5 py-0.5">Enter</kbd> to launch.
          </p>
        )}

        <div className="mt-5">
          <UrlTabStrip urls={urls} onChange={setUrls} errors={touched ? urlErrors : []} />
        </div>

        <div className="mt-5 flex flex-col items-start justify-between gap-4 border-t border-line pt-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2 text-[11px] text-muted">
            <LockKeyhole className="h-3.5 w-3.5" aria-hidden="true" />
            Queries live only in this request and your local history.
          </div>
          <button
            type="button"
            onClick={submit}
            disabled={!valid || status === "loading"}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-accent-gradient px-6 text-sm font-bold text-accent-fg shadow-glow transition-transform duration-150 hover:scale-[1.02] active:scale-100 disabled:scale-100 disabled:opacity-40 sm:w-auto"
          >
            {status === "loading" ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {status === "loading" ? "Researching…" : "Start research"}
          </button>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-3">
        <span className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Try</span>
        <ExampleChips onSelect={selectExample} selected={selectedExample} />
      </div>
    </div>
  );
}
