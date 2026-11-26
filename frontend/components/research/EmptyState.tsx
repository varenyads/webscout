import { Compass, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function EmptyState({
  icon: Icon = Compass,
  title,
  description,
  actionLabel,
  actionHref,
}: {
  icon?: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
}): React.JSX.Element {
  return (
    <div className="flex min-h-[380px] flex-col items-center justify-center rounded-3xl border border-dashed border-line px-6 py-16 text-center">
      <div className="relative mb-6">
        <div className="absolute inset-0 rounded-full bg-accent opacity-20 blur-2xl" />
        <span className="relative flex h-20 w-20 items-center justify-center rounded-3xl bg-accent-soft text-accent">
          <Icon className="h-9 w-9" strokeWidth={1.5} />
        </span>
      </div>
      <h2 className="font-display text-2xl font-bold">{title}</h2>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">{description}</p>
      {actionLabel && actionHref && (
        <Button asChild size="lg" className="mt-7">
          <Link href={actionHref}>{actionLabel}</Link>
        </Button>
      )}
    </div>
  );
}
