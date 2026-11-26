import type { ReactNode } from "react";
import { BottomTabBar } from "@/components/layout/BottomTabBar";
import { NowBrowsingBar } from "@/components/layout/NowBrowsingBar";
import { Sidebar } from "@/components/layout/Sidebar";
import { TopBar } from "@/components/layout/TopBar";

export function AppShell({ children }: { children: ReactNode }): React.JSX.Element {
  return (
    <div className="flex h-dvh gap-0 overflow-hidden bg-bg p-0 md:gap-3 md:p-3">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-none border-line bg-surface md:rounded-3xl md:border">
        <TopBar />
        <main id="main-scroll" className="min-h-0 flex-1 overflow-y-auto pb-28 md:pb-0">
          {children}
        </main>
        <NowBrowsingBar />
      </div>
      <BottomTabBar />
    </div>
  );
}
