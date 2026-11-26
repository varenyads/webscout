"use client";

import { ChevronLeft, ChevronRight, Moon, Search, Sun } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useResearch } from "@/hooks/useResearch";
import { useTheme } from "@/hooks/useTheme";
import { cn, truncate } from "@/lib/utils";

const TITLES: Record<string, string> = {
  "/": "Discover",
  "/research": "Research",
  "/history": "Your library",
};

export function TopBar(): React.JSX.Element {
  const router = useRouter();
  const pathname = usePathname();
  const { query } = useResearch();
  const { theme, toggleTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const scroller = document.getElementById("main-scroll");
    if (!scroller) return;
    const onScroll = (): void => setScrolled(scroller.scrollTop > 12);
    onScroll();
    scroller.addEventListener("scroll", onScroll, { passive: true });
    return () => scroller.removeEventListener("scroll", onScroll);
  }, [pathname]);

  return (
    <header
      className={cn(
        "sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b px-4 transition-colors duration-250 md:px-6",
        scrolled ? "border-line bg-surface/90 backdrop-blur-xl" : "border-transparent bg-surface",
      )}
    >
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => router.back()}
          aria-label="Go back"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-elevated text-muted transition-colors hover:text-fg"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => router.forward()}
          aria-label="Go forward"
          className="hidden h-10 w-10 items-center justify-center rounded-full bg-elevated text-muted transition-colors hover:text-fg sm:flex"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      <div className="hidden min-w-0 flex-1 justify-center lg:flex">
        <Link
          href="/#research-form"
          className="group flex h-11 w-full max-w-xl items-center gap-3 rounded-full border border-line bg-elevated/70 px-5 transition-all duration-150 hover:border-accent/50 hover:bg-elevated"
        >
          <Search className="h-4 w-4 shrink-0 text-muted group-hover:text-accent" />
          <span className={cn("truncate text-sm", query ? "text-fg" : "text-muted")}>
            {query ? truncate(query, 72) : "Ask WebScout to compare anything across your tabs…"}
          </span>
        </Link>
      </div>

      <div className="ml-auto flex items-center gap-2 lg:ml-0">
        <span className="hidden font-display text-sm font-bold md:block">{TITLES[pathname] ?? "WebScout"}</span>
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-elevated text-muted transition-colors hover:text-fg"
        >
          {theme === "dark" ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
        </button>
        <span
          aria-label="Demo profile"
          className="hidden h-10 w-10 items-center justify-center rounded-full bg-accent-gradient text-[11px] font-extrabold text-accent-fg sm:flex"
        >
          WS
        </span>
      </div>
    </header>
  );
}
