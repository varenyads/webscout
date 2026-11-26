"use client";

import { motion } from "framer-motion";
import { Crown, ExternalLink, Sparkles } from "lucide-react";
import { Favicon } from "@/components/ui/favicon";
import type { Recommendation } from "@/lib/types";
import { getDomain } from "@/lib/utils";

export function RecommendationCard({ recommendation }: { recommendation: Recommendation }): React.JSX.Element {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="rounded-3xl bg-accent-gradient p-[1.5px] shadow-glow"
    >
      <article className="relative overflow-hidden rounded-3xl bg-surface p-6 md:p-8">
        <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-accent opacity-[0.12] blur-3xl" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-3xl">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-gradient px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-wider text-accent-fg">
                <Crown className="h-3.5 w-3.5" /> Top pick
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-muted">
                <Sparkles className="h-3.5 w-3.5 text-accent" /> AI recommendation
              </span>
            </div>

            <h2 className="font-display text-3xl font-extrabold sm:text-4xl">{recommendation.winner}</h2>
            <p className="mt-4 text-sm leading-relaxed text-fg/85 md:text-base">{recommendation.reasoning}</p>

            {recommendation.source_urls.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2">
                {recommendation.source_urls.map((url, index) => (
                  <a
                    key={url + index}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-line bg-elevated/70 px-3 py-2 text-xs font-semibold text-fg transition-colors hover:border-accent hover:text-accent"
                  >
                    <Favicon url={url} size={16} />
                    {getDomain(url)}
                    <ExternalLink className="h-3 w-3 text-muted" />
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </article>
    </motion.div>
  );
}
