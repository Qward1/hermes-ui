import type * as React from "react"
import { cn } from "@/lib/utils"

/**
 * Section titles are sentence-case and semibold. Hierarchy comes from weight,
 * size and spacing — not from rules, boxes or uppercase tracking.
 */
export function Section({
  title,
  meta,
  action,
  children,
  quiet,
  className,
}: {
  title: string
  meta?: string
  action?: React.ReactNode
  children: React.ReactNode
  /** Secondary sections render a smaller, dimmer title. */
  quiet?: boolean
  className?: string
}) {
  return (
    <section className={cn("flex flex-col", quiet ? "gap-2" : "gap-3", className)}>
      <header className="flex items-baseline justify-between gap-4 px-3">
        <div className="flex items-baseline gap-2">
          <h2
            className={cn(
              "font-semibold tracking-tight",
              quiet ? "text-[0.8125rem] text-muted-foreground" : "text-[0.9375rem] text-foreground",
            )}
          >
            {title}
          </h2>
          {meta ? <span className="text-xs text-subtle tabular-nums">{meta}</span> : null}
        </div>
        {action}
      </header>
      {children}
    </section>
  )
}

/** A soft grouping surface. No outline by default — the fill is the boundary. */
export function Panel({
  className,
  bordered,
  children,
}: {
  className?: string
  bordered?: boolean
  children: React.ReactNode
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl bg-surface/70",
        bordered && "border border-border bg-surface",
        className,
      )}
    >
      {children}
    </div>
  )
}

/** Rows separated by rhythm and hover, not hairlines. */
export function RowList({ className, children }: { className?: string; children: React.ReactNode }) {
  return <ul className={cn("flex flex-col", className)}>{children}</ul>
}
