"use client";

import { motion } from "framer-motion";
import { ArrowDownRight, Sparkles } from "lucide-react";
import { QueryForm } from "@/components/research/QueryForm";

export function Hero(): React.JSX.Element {
  return (
    <section className="relative overflow-hidden px-5 pb-16 pt-12 md:px-10 md:pb-24 md:pt-16">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-24 -top-32 h-[420px] w-[420px] rounded-full bg-accent opacity-20 blur-[110px] animate-float" />
        <div className="absolute -right-20 top-20 h-[360px] w-[360px] rounded-full bg-accent opacity-[0.14] blur-[100px]" />
        <div className="absolute bottom-0 left-1/3 h-[240px] w-[420px] rounded-full bg-accent opacity-[0.08] blur-[90px]" />
      </div>

      <div className="mx-auto max-w-4xl text-center">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent-soft px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-accent"
        >
          <Sparkles className="h-3.5 w-3.5" /> The research agent for your tabs
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
          className="text-balance font-display text-[2.6rem] font-extrabold leading-[1.02] tracking-tight sm:text-6xl md:text-[4.6rem]"
        >
          Your browser,
          <br />
          <span className="bg-accent-gradient bg-clip-text text-transparent">working for you.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="mx-auto mt-6 max-w-2xl text-balance text-base leading-relaxed text-muted md:text-lg"
        >
          Give WebScout a question and a handful of URLs. It opens every tab, extracts the evidence,
          and hands back a cited comparison — not another list of links.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="mx-auto mt-10 max-w-3xl text-left"
        >
          <QueryForm />
        </motion.div>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs text-muted">
          <span className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-success" /> Up to 5 sites at once
          </span>
          <span className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-success" /> A source link for every claim
          </span>
          <span className="flex items-center gap-2">
            <ArrowDownRight className="h-3.5 w-3.5 text-accent" /> Meet the agent below
          </span>
        </div>
      </div>
    </section>
  );
}
