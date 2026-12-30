"use client";

import { Loader2, Radio, WifiOff } from "lucide-react";
import { type ModelsSource } from "@/lib/useModelsData";
import { cn } from "@/lib/utils";

function relativeTime(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const mins = Math.round(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  return `${hours}h ago`;
}

type Props = {
  source: ModelsSource;
  updatedAt: number;
  loading?: boolean;
  onRetry?: () => void;
  className?: string;
};

/**
 * Non-blocking status chip showing whether model data is live or fallback and
 * when it was last refreshed. Never prevents the tool from being used.
 */
export function DataFreshnessBadge({ source, updatedAt, loading, onRetry, className }: Props) {
  if (loading) {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full border border-border bg-elevated px-2.5 py-1 text-xs text-muted",
          className,
        )}
      >
        <Loader2 size={12} className="animate-spin" />
        Loading model data…
      </span>
    );
  }

  if (source === "live") {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full border border-success/40 bg-success/10 px-2.5 py-1 text-xs text-success",
          className,
        )}
        title="Fetched from OpenRouter"
      >
        <Radio size={12} />
        Live data
        <span className="opacity-70">· updated {relativeTime(updatedAt)}</span>
      </span>
    );
  }

  return (
    <span
      className={cn(
        "inline-flex flex-wrap items-center gap-1.5 rounded-full border border-warning/40 bg-warning/10 px-2.5 py-1 text-xs text-warning",
        className,
      )}
      title="OpenRouter could not be reached"
    >
      <WifiOff size={12} />
      Built-in list, may be outdated
      {onRetry && (
        <button type="button" onClick={onRetry} className="font-bold underline">
          Retry
        </button>
      )}
    </span>
  );
}
