import { ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"
import {
  componentStateLabel,
  resourceStateLabel,
  sourceStateLabel,
  type ComponentState,
  type DataSource,
  type Resource,
  type SystemComponent,
} from "@/lib/system-data"

/** A dot plus text is enough. Only real errors earn red. */
export function StateDot({ state, className }: { state: ComponentState; className?: string }) {
  const tone =
    state === "error"
      ? "text-danger"
      : state === "warning"
        ? "text-warning"
        : state === "off"
          ? "text-subtle"
          : "text-success"

  return (
    <span className={cn("inline-flex shrink-0 items-center gap-1.5 text-[0.6875rem]", tone, className)}>
      <span
        className={cn("size-1.5 rounded-full", state === "off" ? "border border-current" : "bg-current")}
        aria-hidden
      />
      {componentStateLabel[state]}
    </span>
  )
}

export function ComponentRow({
  component,
  selected,
  onSelect,
}: {
  component: SystemComponent
  selected: boolean
  onSelect?: () => void
}) {
  const interactive = Boolean(onSelect && component.facts?.length)

  const body = (
    <>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[0.8125rem] font-medium text-foreground">{component.name}</span>
        <span className="mt-0.5 block truncate text-[0.75rem] text-muted-foreground">{component.detail}</span>
      </span>
      <StateDot state={component.state} />
      {interactive ? <ChevronRight className="size-3.5 shrink-0 text-subtle" aria-hidden /> : null}
    </>
  )

  if (!interactive) {
    return (
      <li className="flex items-center gap-3 px-2.5 py-3">
        {body}
      </li>
    )
  }

  return (
    <li>
      <button
        type="button"
        onClick={onSelect}
        aria-current={selected ? "true" : undefined}
        className={cn(
          "flex w-full items-center gap-3 rounded-lg px-2.5 py-3 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
          selected ? "bg-accent" : "hover:bg-surface",
        )}
      >
        {body}
      </button>
    </li>
  )
}

export function ResourceBar({ resource }: { resource: Resource }) {
  return (
    <li className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-[0.75rem] text-muted-foreground">{resource.label}</span>
        <span className="text-[0.75rem] text-foreground tabular-nums">{resource.value}</span>
      </div>
      <div className="h-1 overflow-hidden rounded-full bg-elevated" role="presentation">
        <div
          className={cn("h-full rounded-full", resource.state === "warning" ? "bg-warning" : "bg-success/70")}
          style={{ width: `${resource.percent}%` }}
        />
      </div>
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-[0.6875rem] text-subtle">{resourceStateLabel[resource.state]}</span>
        {resource.hint ? <span className="text-[0.6875rem] text-subtle tabular-nums">{resource.hint}</span> : null}
      </div>
    </li>
  )
}

export function SourceRow({ source, onSelect }: { source: DataSource; onSelect?: () => void }) {
  const dim = source.state === "manual"

  const body = (
    <>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[0.8125rem] text-foreground">{source.name}</span>
        <span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[0.6875rem] text-subtle">
          <span
            className={cn(
              "inline-flex items-center gap-1.5",
              dim ? "text-subtle" : "text-success",
            )}
          >
            <span
              className={cn("size-1.5 rounded-full", dim ? "border border-current" : "bg-current")}
              aria-hidden
            />
            {sourceStateLabel[source.state]}
          </span>
          {source.detail ? (
            <>
              <span aria-hidden className="text-subtle/50">·</span>
              <span>{source.detail}</span>
            </>
          ) : null}
          {source.updated ? (
            <>
              <span aria-hidden className="text-subtle/50">·</span>
              <span>{source.updated}</span>
            </>
          ) : null}
        </span>
        {source.note ? <span className="mt-1 block text-[0.6875rem] leading-snug text-subtle">{source.note}</span> : null}
      </span>
      {onSelect ? <ChevronRight className="size-3.5 shrink-0 text-subtle" aria-hidden /> : null}
    </>
  )

  if (!onSelect) {
    return <li className="flex items-start gap-3 px-2.5 py-3">{body}</li>
  }

  return (
    <li>
      <button
        type="button"
        onClick={onSelect}
        className="flex w-full items-start gap-3 rounded-lg px-2.5 py-3 text-left transition-colors outline-none hover:bg-surface focus-visible:ring-2 focus-visible:ring-ring/60"
      >
        {body}
      </button>
    </li>
  )
}

/** Shared section shell: small heading, quiet body. */
export function SystemSection({
  title,
  action,
  children,
}: {
  title: string
  action?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <section className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-2 px-2.5">
        <h2 className="text-[0.75rem] font-medium text-subtle">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  )
}
