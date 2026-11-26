"use client";

import { Compass, History, Moon, PlusCircle, Sun } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "@/hooks/useTheme";
import { cn } from "@/lib/utils";

export function BottomTabBar(): React.JSX.Element {
  const router = useRouter();
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();

  const tabs = [
    { label: "Home", icon: Compass, active: pathname === "/", action: () => router.push("/") },
    { label: "Research", icon: PlusCircle, active: false, action: () => router.push("/#research-form") },
    { label: "Library", icon: History, active: pathname === "/history", action: () => router.push("/history") },
    {
      label: "Theme",
      icon: theme === "dark" ? Sun : Moon,
      active: false,
      action: toggleTheme,
    },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="safe-bottom fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-line bg-surface/95 backdrop-blur-xl md:hidden"
    >
      {tabs.map(({ label, icon: Icon, active, action }) => (
        <button
          key={label}
          type="button"
          onClick={action}
          aria-label={label}
          aria-current={active ? "page" : undefined}
          className={cn(
            "flex min-h-14 flex-col items-center justify-center gap-1 text-[10px] font-semibold transition-colors",
            active ? "text-accent" : "text-muted hover:text-fg",
          )}
        >
          <Icon className="h-5 w-5" strokeWidth={active ? 2.3 : 1.8} />
          {label}
        </button>
      ))}
    </nav>
  );
}
