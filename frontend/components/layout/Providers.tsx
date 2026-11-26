"use client";

import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";
import { ResearchProvider } from "@/hooks/useResearch";
import { ThemeProvider } from "@/hooks/useTheme";

export function Providers({ children }: { children: ReactNode }): React.JSX.Element {
  return (
    <ThemeProvider>
      <ResearchProvider>
        <MotionConfig reducedMotion="user">{children}</MotionConfig>
      </ResearchProvider>
    </ThemeProvider>
  );
}
