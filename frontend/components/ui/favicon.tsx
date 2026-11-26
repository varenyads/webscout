"use client";

import { Globe2 } from "lucide-react";
import { useState } from "react";
import { cn, faviconUrl } from "@/lib/utils";

export function Favicon({
  url,
  className,
  size = 32,
}: {
  url: string;
  className?: string;
  size?: number;
}): React.JSX.Element {
  const [failed, setFailed] = useState(false);

  if (!url || failed) {
    return (
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex shrink-0 items-center justify-center rounded-full bg-elevated text-muted",
          className,
        )}
        style={{ width: size, height: size }}
      >
        <Globe2 style={{ width: size * 0.5, height: size * 0.5 }} />
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element -- third-party favicon endpoint
    <img
      aria-hidden="true"
      src={faviconUrl(url)}
      alt=""
      width={size}
      height={size}
      onError={() => setFailed(true)}
      className={cn("shrink-0 rounded-full bg-elevated object-contain p-1", className)}
      style={{ width: size, height: size }}
    />
  );
}
