"use client";

import { motion } from "framer-motion";
import { Globe2, Plus, X } from "lucide-react";
import { AnimatePresence } from "framer-motion";
import { useRef } from "react";
import { Favicon } from "@/components/ui/favicon";
import { cn, getDomain } from "@/lib/utils";

export function UrlTabStrip({
  urls,
  onChange,
  errors,
  max = 5,
}: {
  urls: string[];
  onChange: (urls: string[]) => void;
  errors: (string | null)[];
  max?: number;
}): React.JSX.Element {
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  const update = (index: number, value: string): void => {
    onChange(urls.map((url, position) => (position === index ? value : url)));
  };

  const add = (): void => {
    if (urls.length >= max) return;
    onChange([...urls, ""]);
    requestAnimationFrame(() => inputRefs.current[urls.length]?.focus());
  };

  const remove = (index: number): void => {
    if (urls.length === 1) {
      update(index, "");
      return;
    }
    onChange(urls.filter((_, position) => position !== index));
  };

  const normalize = (index: number): void => {
    const raw = urls[index]?.trim() ?? "";
    if (raw && !/^https?:\/\//i.test(raw)) update(index, `https://${raw}`);
  };

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
          Sites to open <span className="text-accent">{urls.length}/{max}</span>
        </span>
        <span className="text-[11px] text-muted">Add up to {max} tabs</span>
      </div>

      <div className="no-scrollbar flex items-end gap-2 overflow-x-auto pb-1" role="group" aria-label="Source URLs">
        <AnimatePresence initial={false}>
          {urls.map((url, index) => {
            const error = errors[index];
            const domain = url ? getDomain(url) : "new tab";
            return (
              <motion.div
                key={index}
                layout
                initial={{ opacity: 0, y: -8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className={cn(
                  "group flex h-11 min-w-[190px] max-w-[230px] shrink-0 items-center gap-2 rounded-t-xl rounded-b-md border border-b-2 px-3 transition-colors",
                  error ? "border-danger/60" : "border-line bg-elevated/80 focus-within:border-accent",
                )}
              >
                <Favicon url={url} size={20} />
                <input
                  ref={(element) => {
                    inputRefs.current[index] = element;
                  }}
                  value={url}
                  onChange={(event) => update(index, event.target.value)}
                  onBlur={() => normalize(index)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      if (url.trim()) {
                        if (urls.length < max) add();
                        else inputRefs.current[0]?.focus();
                      }
                    } else if (event.key === "Escape") {
                      event.currentTarget.blur();
                    } else if (event.key === "ArrowRight" && index < urls.length - 1) {
                      inputRefs.current[index + 1]?.focus();
                    } else if (event.key === "ArrowLeft" && index > 0) {
                      inputRefs.current[index - 1]?.focus();
                    }
                  }}
                  aria-label={`Source URL ${index + 1}`}
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? `url-error-${index}` : undefined}
                  placeholder="https://site.com"
                  className="min-w-0 flex-1 bg-transparent text-xs text-fg outline-none placeholder:text-muted"
                />
                <button
                  type="button"
                  onClick={() => remove(index)}
                  aria-label={`Remove source ${index + 1}`}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-danger-soft hover:text-danger"
                >
                  {urls.length === 1 ? <X className="h-3.5 w-3.5 opacity-40" /> : <X className="h-3.5 w-3.5" />}
                </button>
                <span className="sr-only">{domain}</span>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {urls.length < max && (
          <button
            type="button"
            onClick={add}
            aria-label="Add another source URL"
            className="flex h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-dashed border-line px-3 text-muted transition-colors hover:border-accent hover:text-accent"
          >
            <Plus className="h-4 w-4" />
            <span className="text-xs font-semibold">New tab</span>
          </button>
        )}
      </div>

      {errors.some(Boolean) && (
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1" aria-live="polite">
          {errors.map((error, index) =>
            error ? (
              <li key={index} id={`url-error-${index}`} className="flex items-center gap-1 text-xs text-danger">
                <Globe2 className="h-3 w-3" /> Tab {index + 1}: {error}
              </li>
            ) : null,
          )}
        </ul>
      )}
    </div>
  );
}
