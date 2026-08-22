import {
  ChevronRight,
  FileText,
  FolderSync,
  ListChecks,
  MessageSquare,
  UserPen,
  Vault,
  type LucideIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"
import {
  sourceStatusLabel,
  type MemorySourceEntry,
  type SourceKind,
  type SourceStatus,
} from "@/lib/memory-sources-data"

export const sourceKindIcon: Record<SourceKind, LucideIcon> = {
  vault: Vault,
  sync: FolderSync,
  workspace: FileText,
  tasks: ListChecks,
  manual: UserPen,
  conversations: MessageSquare,
}

/** Healthy is quiet; only paused and error earn colour. */
const statusTone: Record<SourceStatus, string> = {
  connected: "text-muted-foreground",
  synced: "text-muted-foreground",
  updating: "text-brand",
  paused: "text-subtle",
  error: "text-danger",
}

export function SourceStatusTag({ status, className }: { status: SourceStatus; className?: string }) {
  return (
    <span className={cn("inline-flex shrink-0 items-center gap-1.5 text-[0.6875rem]", statusTone[status], className)}>
      <span
        className={cn("size-1.5 rounded-full bg-current", status === "updating" && "animate-pulse")}
        aria-hidden
      />
      {sourceStatusLabel[status]}
    </span>
  )
}

/** One scannable line per source. Full detail lives in the drawer. */
export function SourceRow({
  source,
  selected,
  onSelect,
}: {
  source: MemorySourceEntry
  selected: boolean
  onSelect: () => void
}) {
  const Icon = sourceKindIcon[source.kind]

  return (
    <li>
      <button
        type="button"
        onClick={onSelect}
        aria-current={selected ? "true" : undefined}
        className={cn(
          "group flex w-full items-start gap-3 rounded-lg px-2.5 py-3 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
          selected ? "bg-accent" : "hover:bg-surface",
          source.status === "paused" && "opacity-75",
        )}
      >
        <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg bg-elevated/70 text-muted-foreground">
          <Icon className="size-3.5" aria-hidden />
        </span>

        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1">
            <span className="text-[0.8125rem] font-medium text-foreground">{source.name}</span>
            <SourceStatusTag status={source.status} />
          </span>

          <span className="block text-[0.75rem] leading-snug text-muted-foreground">{source.summary}</span>

          {source.meta ? (
            <span className="block text-[0.6875rem] leading-snug text-subtle">{source.meta}</span>
          ) : null}
        </span>

        <ChevronRight className="mt-1 size-4 shrink-0 text-subtle/70 transition-colors group-hover:text-muted-foreground" />
      </button>
    </li>
  )
}
