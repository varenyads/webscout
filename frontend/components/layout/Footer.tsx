import { Compass } from "lucide-react";

export function Footer(): React.JSX.Element {
  return (
    <footer className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-3 border-t border-line px-6 py-8 text-xs text-muted sm:flex-row">
      <div className="flex items-center gap-2">
        <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-accent-gradient text-accent-fg">
          <Compass className="h-3.5 w-3.5" />
        </span>
        <span className="font-semibold text-fg">WebScout</span>
        <span className="text-muted">— your browser that browses.</span>
      </div>
      <p>Built for wHACKiest 2026 · Track 2 · Demo build</p>
    </footer>
  );
}
