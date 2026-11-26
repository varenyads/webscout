"use client";

import { motion } from "framer-motion";
import { Code2, Headphones, Laptop } from "lucide-react";
import { EXAMPLES, type Example } from "@/lib/examples";
import { cn } from "@/lib/utils";

const ICONS = { laptop: Laptop, headphones: Headphones, code: Code2 };

export function ExampleChips({
  onSelect,
  selected,
}: {
  onSelect: (example: Example) => void;
  selected?: string;
}): React.JSX.Element {
  return (
    <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 py-2" aria-label="Example research prompts">
      {EXAMPLES.map((example) => {
        const Icon = ICONS[example.icon];
        const active = selected === example.label;
        return (
          <motion.button
            key={example.label}
            type="button"
            layout
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.15 }}
            onClick={() => onSelect(example)}
            className={cn(
              "flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-colors",
              active
                ? "border-accent/50 bg-accent-soft text-accent"
                : "border-line bg-elevated/60 text-muted hover:border-accent/40 hover:text-fg",
            )}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            {example.label}
          </motion.button>
        );
      })}
    </div>
  );
}
