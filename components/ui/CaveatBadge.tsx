"use client";

import { useState } from "react";
import { Info, TriangleAlert, X } from "lucide-react";
import { cn } from "@/lib/utils";

type CaveatBadgeProps = {
  children: React.ReactNode;
  /** When false the strip cannot be dismissed (for non-negotiable limitations). */
  dismissible?: boolean;
  /** "info" is for notes that are not limitations, such as privacy notes. */
  tone?: "warning" | "info";
  className?: string;
};

/** Amber limitation strip shown near the top of a tool. */
export function CaveatBadge({ children, dismissible = true, tone = "warning", className }: CaveatBadgeProps) {
  const [hidden, setHidden] = useState(false);
  if (hidden) return null;
  const info = tone === "info";
  const Glyph = info ? Info : TriangleAlert;

  return (
    <div
      role="note"
      className={cn(
        "flex items-start gap-2 rounded-lg border px-3 py-2 text-sm",
        info ? "border-border bg-elevated text-muted" : "border-warning/40 bg-warning/10 text-warning",
        className,
      )}
    >
      <Glyph size={16} className="mt-0.5 shrink-0" />
      <div className="flex-1 leading-relaxed">{children}</div>
      {dismissible && (
        <button
          type="button"
          onClick={() => setHidden(true)}
          aria-label="Dismiss caveat"
          className="shrink-0 rounded p-0.5 opacity-70 transition-opacity hover:opacity-100"
        >
          <X size={15} />
        </button>
      )}
    </div>
  );
}
