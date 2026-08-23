import type * as React from "react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/**
 * One container for every route, so the text edge never shifts when you
 * navigate. Two widths only: `wide` for grids and dense boards, `narrow` for
 * record lists and settings, where a shorter measure stays scannable.
 *
 * Everything inside aligns on a 0.75rem inset (`px-3`), which is also what
 * `Section`, `PageHeader` and list rows use — see `RowList`.
 */
export function PageContainer({
  width = "wide",
  className,
  children,
}: {
  width?: "wide" | "narrow"
  className?: string
  children: React.ReactNode
}) {
  return (
    <div
      className={cn(
        "mx-auto flex w-full flex-col gap-6 px-3 py-6 md:px-7 md:py-8",
        width === "wide" ? "max-w-[1320px]" : "max-w-[1180px]",
        className,
      )}
    >
      {children}
    </div>
  )
}

/**
 * Page title, one line of counts, and at most two actions. Actions collapse to
 * icons on narrow screens via `PageAction`, so nothing clips or wraps.
 */
export function PageHeader({
  title,
  meta,
  actions,
  className,
}: {
  title: string
  meta?: React.ReactNode
  actions?: React.ReactNode
  className?: string
}) {
  return (
    <header className={cn("flex items-start justify-between gap-4 px-3", className)}>
      <div className="flex min-w-0 flex-col gap-1">
        <h1 className="text-[1.375rem] leading-tight font-semibold tracking-tight text-balance">
          {title}
        </h1>
        {meta ? <p className="text-[0.8125rem] text-muted-foreground">{meta}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
    </header>
  )
}

/**
 * A header action. Below `sm` it collapses to a square icon button so the label
 * can never clip or wrap; the accessible name is kept either way. Padding lives
 * here rather than per-page, which is what previously drifted between routes.
 */
export function PageAction({
  icon,
  label,
  onClick,
  variant = "default",
  /** Keep the text label at every width — for a sole primary action. */
  alwaysLabel,
}: {
  icon: React.ReactNode
  label: string
  onClick?: () => void
  variant?: "default" | "brand" | "outline" | "secondary" | "ghost"
  alwaysLabel?: boolean
}) {
  return (
    <Button
      variant={variant}
      onClick={onClick}
      aria-label={label}
      className={cn("h-9 gap-1.5", alwaysLabel ? "px-3.5" : "size-9 p-0 sm:w-auto sm:px-3.5")}
    >
      {icon}
      <span className={alwaysLabel ? undefined : "hidden sm:inline"}>{label}</span>
    </Button>
  )
}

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

/**
 * Rows separated by rhythm and hover, not hairlines.
 *
 * The `-mx-1` pull plus `px-4` rows puts row text on the same 0.75rem inset as
 * `Section` and `PageHeader`, while letting the hover surface breathe past it.
 */
export function RowList({ className, children }: { className?: string; children: React.ReactNode }) {
  return <ul className={cn("-mx-1 flex flex-col", className)}>{children}</ul>
}
