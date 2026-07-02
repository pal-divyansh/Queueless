"use client";

import { cn, padToken } from "@/lib/utils";

interface TokenBoardProps {
  currentToken: number | null;
  yourToken: number;
  status: "waiting" | "serving" | "completed" | "skipped" | "cancelled";
  className?: string;
}

/**
 * The token board is QueueLess's signature visual: a departure-board style
 * readout pairing "now serving" against "your token" so the gap is felt at a glance,
 * the way a transit board or a deli counter ticket display works.
 */
export function TokenBoard({ currentToken, yourToken, status, className }: TokenBoardProps) {
  const isYourTurn = status === "serving";
  const isDone = status === "completed" || status === "cancelled" || status === "skipped";

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[var(--radius-card)] border bg-surface",
        isYourTurn ? "border-live/60" : "border-border",
        className
      )}
    >
      {isYourTurn && (
        <div className="absolute inset-0 bg-gradient-to-br from-live/10 via-transparent to-transparent" />
      )}
      <div className="relative grid grid-cols-2 divide-x divide-border">
        <div className="flex flex-col items-center justify-center gap-2 px-4 py-8">
          <span className="text-xs font-display font-medium uppercase tracking-[0.18em] text-text-muted">
            Now serving
          </span>
          <span
            className={cn(
              "font-token text-5xl font-semibold sm:text-6xl",
              isYourTurn ? "text-live" : "text-text"
            )}
          >
            {padToken(currentToken)}
          </span>
          {isYourTurn && (
            <span className="flex items-center gap-1.5 text-xs font-medium text-live">
              <span className="h-1.5 w-1.5 rounded-full bg-live animate-pulse-live" />
              That&apos;s you — please proceed
            </span>
          )}
        </div>
        <div className="flex flex-col items-center justify-center gap-2 px-4 py-8">
          <span className="text-xs font-display font-medium uppercase tracking-[0.18em] text-text-muted">
            Your token
          </span>
          <span
            className={cn(
              "font-token text-5xl font-semibold sm:text-6xl",
              isDone ? "text-text-muted line-through decoration-2" : "text-accent"
            )}
          >
            {padToken(yourToken)}
          </span>
          <span className="text-xs text-text-muted capitalize">{status}</span>
        </div>
      </div>
    </div>
  );
}
