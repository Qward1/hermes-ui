import { Circle, CircleDot, FileText, Lightbulb, ListChecks, MessageSquare, PenLine, RefreshCw, Send, UserPen, type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { memorySourceLabel, memoryTypeLabel, type MemoryItem, type MemorySource, type MemoryType } from "@/lib/memory-data"

/** Types stay recognizable through icon + label, not through six accent colors. */
export const memoryTypeIcon: Record<MemoryType, LucideIcon> = {
  decision: Lightbulb,
  fact: CircleDot,
  note: PenLine,
  event: Circle,
  project_update: RefreshCw,
}

export const memorySourceIcon: Record<MemorySource, LucideIcon> = {
  conversation: MessageSquare,
  workspace: FileText,
  task: ListChecks,
  telegram: Send,
  manual: UserPen,
}

export function MemoryTypeTag({ type, className }: { type: MemoryType; className?: string }) {
  const Icon = memoryTypeIcon[type]
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-[0.6875rem]", type === "decision" ? "text-brand/90" : "text-subtle", className)}>
      <Icon className="size-3" aria-hidden />
      {memoryTypeLabel[type]}
    </span>
  )
}

export function SourceLabel({ item, className }: { item: MemoryItem; className?: string }) {
  const Icon = memorySourceIcon[item.source]
  return (
    <span className={cn("inline-flex min-w-0 items-center gap-1.5 text-[0.6875rem] text-subtle", className)}>
      <Icon className="size-3 shrink-0" aria-hidden />
      <span className="truncate">{item.sourceLabel ?? memorySourceLabel[item.source]}</span>
    </span>
  )
}

export function StatusLabel({ status }: { status: MemoryItem["status"] }) {
  if (!status) return null
  return (
    <span className={cn("text-[0.6875rem]", status === "confirmed" ? "text-success" : "text-subtle")}>
      {status === "confirmed" ? "Подтверждено" : "Черновик"}
    </span>
  )
}

/** One scannable line per memory. Full metadata lives in the drawer. */
export function MemoryRow({
  item,
  selected,
  onSelect,
}: {
  item: MemoryItem
  selected: boolean
  onSelect: () => void
}) {
  return (
    <li>
      <button
        type="button"
        onClick={onSelect}
        aria-current={selected ? "true" : undefined}
        className={cn(
          "flex w-full flex-col gap-1 rounded-lg px-2.5 py-3 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
          selected ? "bg-accent" : "hover:bg-surface",
        )}
      >
        <div className="flex items-center gap-2.5">
          <MemoryTypeTag type={item.type} />
          <span className="ml-auto shrink-0 text-[0.6875rem] text-subtle tabular-nums">{item.occurredAt}</span>
        </div>

        <p className="text-[0.8125rem] leading-snug font-medium text-pretty text-foreground">{item.title}</p>

        <p className="line-clamp-1 text-[0.75rem] leading-snug text-muted-foreground">{item.content}</p>

        <div className="mt-0.5 flex min-w-0 items-center gap-2">
          {item.projectName ? <span className="shrink-0 text-[0.6875rem] text-subtle">{item.projectName}</span> : null}
          {item.projectName ? <span aria-hidden className="text-subtle/50">·</span> : null}
          <SourceLabel item={item} className="min-w-0" />
        </div>
      </button>
    </li>
  )
}
