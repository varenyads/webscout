"use client";

import { motion } from "framer-motion";
import { ArrowRight, GitCompareArrows, Globe2, ScanSearch, TextCursorInput } from "lucide-react";

const STEPS = [
  {
    number: "01",
    title: "Input",
    body: "Ask in plain language and pin the tabs you want compared.",
    icon: TextCursorInput,
  },
  {
    number: "02",
    title: "Navigate",
    body: "WebScout opens each site headlessly, in parallel.",
    icon: Globe2,
  },
  {
    number: "03",
    title: "Extract",
    body: "Clutter is stripped away; only readable page text is kept.",
    icon: ScanSearch,
  },
  {
    number: "04",
    title: "Compare",
    body: "An AI analyst builds a table, a verdict, and citations.",
    icon: GitCompareArrows,
  },
];

export function HowItWorks(): React.JSX.Element {
  return (
    <section className="border-t border-line px-5 py-16 md:px-10 md:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.18em] text-accent">How it works</p>
            <h2 className="font-display text-3xl font-extrabold sm:text-4xl">From tabs to answer in four moves.</h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-muted">
            No extensions, no account, no copy-pasting between sites. Just a query and the sources you trust.
          </p>
        </div>

        <div className="no-scrollbar -mx-5 flex snap-x gap-4 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-4 md:overflow-visible md:px-0">
          {STEPS.map(({ number, title, body, icon: Icon }, index) => (
            <motion.article
              key={number}
              whileHover={{ y: -4 }}
              transition={{ duration: 0.2 }}
              className="group relative w-[260px] shrink-0 snap-start rounded-3xl border border-line bg-surface p-6 shadow-soft md:w-auto"
            >
              <div className="mb-8 flex items-start justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent">
                  <Icon className="h-5 w-5" strokeWidth={1.9} />
                </span>
                <span className="font-display text-xs font-bold text-muted">{number}</span>
              </div>
              <h3 className="font-display text-xl font-bold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>
              {index < STEPS.length - 1 && (
                <ArrowRight className="absolute -right-3 top-1/2 hidden h-4 w-4 text-accent/60 lg:block" />
              )}
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
