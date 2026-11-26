"use client";

import { Compass, History, Moon, PanelLeftClose, PanelLeftOpen, PlusCircle, Sparkles, Sun } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useTheme } from "@/hooks/useTheme";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "Home", icon: Compass },
  { href: "/#research-form", label: "New research", icon: PlusCircle },
  { href: "/history", label: "Your library", icon: History },
];

export function Sidebar(): React.JSX.Element {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={cn(
        "sticky top-3 hidden h-[calc(100dvh-1.5rem)] shrink-0 flex-col rounded-3xl border border-line bg-surface p-3 transition-[width] duration-250 ease-smooth md:flex",
        collapsed ? "w-[78px]" : "w-[238px]",
      )}
      aria-label="Main navigation"
    >
      <Link href="/" className="mb-7 flex items-center gap-3 rounded-2xl px-2 py-2">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent-gradient text-accent-fg shadow-glow">
          <Compass className="h-5 w-5" strokeWidth={2.2} />
        </span>
        {!collapsed && (
          <span className="min-w-0">
            <span className="block font-display text-[17px] font-extrabold tracking-tight">WebScout</span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
              Research agent
            </span>
          </span>
        )}
      </Link>

      <nav className="flex flex-col gap-1">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = href === "/history" ? pathname === "/history" : href.startsWith("/#") ? false : pathname === "/";
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex h-12 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors duration-150",
                active ? "bg-accent-soft text-accent" : "text-muted hover:bg-elevated hover:text-fg",
              )}
            >
              <Icon className="h-5 w-5 shrink-0" strokeWidth={1.9} />
              {!collapsed && <span className="truncate">{label}</span>}
            </Link>
          );
        })}
      </nav>

      {!collapsed && (
        <div className="mt-7 rounded-2xl border border-line bg-elevated/60 p-4">
          <Sparkles className="mb-2 h-4 w-4 text-accent" />
          <p className="text-xs font-semibold">One query. Every tab.</p>
          <p className="mt-1 text-[11px] leading-relaxed text-muted">
            WebScout opens your sources, compares them, and cites every claim.
          </p>
        </div>
      )}

      <div className="mt-auto flex flex-col gap-1 border-t border-line pt-3">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          className="flex h-12 items-center gap-3 rounded-xl px-3 text-sm font-medium text-muted transition-colors hover:bg-elevated hover:text-fg"
        >
          {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          {!collapsed && <span>{theme === "dark" ? "Light mode" : "Dark mode"}</span>}
        </button>
        <button
          type="button"
          onClick={() => setCollapsed((value) => !value)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="flex h-12 items-center gap-3 rounded-xl px-3 text-sm font-medium text-muted transition-colors hover:bg-elevated hover:text-fg"
        >
          {collapsed ? <PanelLeftOpen className="h-5 w-5" /> : <PanelLeftClose className="h-5 w-5" />}
          {!collapsed && <span>Collapse</span>}
        </button>
      </div>
    </aside>
  );
}
