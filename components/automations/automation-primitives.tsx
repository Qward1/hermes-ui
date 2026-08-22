import { Bell, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"
import {
  automationKindLabel,
  automationStatusLabel,
  destinationLabel,
  projectName,
  type Automation,
  type AutomationStatus,
} from "@/lib/automations-data"

/** Reminder vs agent work is the key distinction, carried by icon + label. */
export function KindTag({ automation, className }: { automation: Automation; className?: string }) {
  const Icon = automation.kind === "agent" ? Sparkles : Bell
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-[0.6875rem]",
        automation.kind === "agent" ? "text-brand/90" : "text-subtle",
        className,
      )}
    >
      <Icon className="size-3 shrink-0" aria-hidden />
      {automationKindLabel[automation.kind]}
    </span>
  )
}

export function StatusTag({ status, className }: { status: AutomationStatus; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 text-[0.6875rem]",
        status === "active" ? "text-success" : status === "paused" ? "text-subtle" : "text-muted-foreground",
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {automationStatusLabel[status]}
    </span>
  )
}

/** One scannable line per automation. Full detail lives in the drawer. */
export function AutomationRow({
  automation,
  selected,
  onSelect,
}: {
  automation: Automation
  selected: boolean
  onSelect: () => void
}) {
  const project = projectName(automation.projectSlug)

  return (
    <li>
      <button
        type="button"
        onClick={onSelect}
        aria-current={selected ? "true" : undefined}
        className={cn(
          "flex w-full flex-col gap-1.5 rounded-lg px-2.5 py-3 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
          selected ? "bg-accent" : "hover:bg-surface",
          automation.status === "completed" && "opacity-75",
        )}
      >
        <div className="flex items-center gap-2.5">
          <KindTag automation={automation} />
          <StatusTag status={automation.status} className="ml-auto" />
        </div>

        <div className="flex flex-col gap-0.5">
          <p className="text-[0.8125rem] leading-snug font-medium text-pretty text-foreground">{automation.title}</p>
          <p className="text-[0.75rem] text-muted-foreground tabular-nums">{automation.scheduleText}</p>
        </div>

        <p className="line-clamp-1 text-[0.75rem] leading-snug text-muted-foreground">{automation.description}</p>

        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-[0.6875rem] text-subtle">
          {automation.nextRunText && automation.status === "active" ? (
            <span className="shrink-0">Следующий запуск: {automation.nextRunText}</span>
          ) : null}
          {automation.nextRunText && automation.status === "active" ? (
            <span aria-hidden className="text-subtle/50">·</span>
          ) : null}
          <span className="truncate">{destinationLabel(automation.destination)}</span>
          {project ? (
            <>
              <span aria-hidden className="text-subtle/50">·</span>
              <span className="shrink-0">{project}</span>
            </>
          ) : null}
        </div>
      </button>
    </li>
  )
}
