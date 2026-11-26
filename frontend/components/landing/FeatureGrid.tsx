"use client";

import { motion } from "framer-motion";
import { Download, History, Link2, ShieldCheck, SplitSquareHorizontal, Zap } from "lucide-react";
import { Card } from "@/components/ui/card";

const FEATURES = [
  {
    title: "Cited by default",
    body: "Every finding and recommendation carries a direct link back to the page it came from.",
    icon: Link2,
    className: "md:col-span-2",
  },
  {
    title: "Parallel browsing",
    body: "Five tabs are read at once, so the answer arrives in seconds not minutes.",
    icon: Zap,
    className: "",
  },
  {
    title: "Built for failure",
    body: "One dead link never sinks the research. Failed sites are reported, not hidden.",
    icon: ShieldCheck,
    className: "",
  },
  {
    title: "Take it with you",
    body: "Copy as Markdown or download a CSV in a single click.",
    icon: Download,
    className: "",
  },
  {
    title: "Local history",
    body: "Reopen past research from Your Library. Nothing leaves this device.",
    icon: History,
    className: "md:col-span-2",
  },
  {
    title: "Compare anything",
    body: "Laptops, headphones, frameworks — the criteria are chosen for your question.",
    icon: SplitSquareHorizontal,
    className: "",
  },
];

export function FeatureGrid(): React.JSX.Element {
  return (
    <section className="border-t border-line px-5 py-16 md:px-10 md:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10">
          <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.18em] text-accent">The details</p>
          <h2 className="font-display text-3xl font-extrabold sm:text-4xl">Small touches, serious research.</h2>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {FEATURES.map(({ title, body, icon: Icon, className }) => (
            <motion.div key={title} whileHover={{ y: -3 }} transition={{ duration: 0.2 }} className={className}>
              <Card className="h-full border-line p-6">
                <span className="mb-5 flex h-11 w-11 items-center justify-center rounded-2xl bg-accent-soft text-accent">
                  <Icon className="h-5 w-5" strokeWidth={1.9} />
                </span>
                <h3 className="font-display text-lg font-bold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
