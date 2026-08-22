import { Terminal, Sparkles, User } from "lucide-react"
import { cn } from "@/lib/utils"
import { taskStatusLabel, executorById, type TaskStatus, type Task } from "@/lib/tasks-data"

/** Small dot + label. Status hierarchy comes from typography, not color blocks. */
const statusTone: Record<TaskStatus, string> = {
  backlog: "bg-subtle/50",
  ready: "bg-muted-foreground",
  doing: "bg-brand",
  review: "bg-warning",
  done: "bg-success",
}

export function TaskStatusTag({ status, className }: { status: TaskStatus; className?: string }) {
  return (
    <span className={cn("flex items-center gap-1.5 text-[0.6875rem] whitespace-nowrap text-muted-foreground", className)}>
      <span aria-hidden className={cn("size-1.5 shrink-0 rounded-full", statusTone[status])} />
      {taskStatusLabel[status]}
    </span>
  )
}

/** Agents get an icon so a glance separates human work from agent work. */
export function ExecutorLabel({
  executorId,
  className,
  withIcon = true,
}: {
  executorId: string
  className?: string
  withIcon?: boolean
}) {
  const executor = executorById(executorId)
  if (!executor) return null

  const Icon = executor.name === "Codex" ? Terminal : executor.kind === "agent" ? Sparkles : User

  return (
    <span className={cn("flex items-center gap-1 text-[0.6875rem] whitespace-nowrap text-muted-foreground", className)}>
      {withIcon ? <Icon className="size-3 shrink-0" /> : null}
      {executor.name}
    </span>
  )
}

export function DueDate({ due, className }: { due?: Task["due"]; className?: string }) {
  if (!due) return null
  return (
    <span
      className={cn(
        "text-[0.6875rem] whitespace-nowrap",
        due.bucket === "overdue" ? "font-medium text-danger" : "text-subtle",
        className,
      )}
    >
      {due.label}
    </span>
  )
}

/** Compact live-run indicator. Status + elapsed time only — never a fake percentage. */
export function RunIndicator({ run, className }: { run: NonNullable<Task["run"]>; className?: string }) {
  const dot = run.state === "running" ? "bg-success" : run.state === "thinking" ? "bg-brand" : "bg-subtle"
  return (
    <span className={cn("flex items-center gap-1.5 text-[0.6875rem] whitespace-nowrap", className)}>
      <span aria-hidden className={cn("size-1.5 shrink-0 rounded-full", dot)} />
      <span className="font-medium text-muted-foreground">{run.status}</span>
      <span aria-hidden className="text-subtle/70">
        ·
      </span>
      <span className="text-subtle tabular-nums">{run.elapsed}</span>
    </span>
  )
}

/** Checkbox used in rows and cards. Visual state only — no side effects here. */
export function TaskCheck({
  checked,
  onToggle,
  label,
  className,
}: {
  checked: boolean
  onToggle: () => void
  label: string
  className?: string
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={`Отметить «${label}»`}
      onClick={(event) => {
        event.stopPropagation()
        onToggle()
      }}
      className={cn(
        "grid size-4 shrink-0 place-items-center rounded-[5px] border transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
        checked
          ? "border-brand/50 bg-brand-muted text-brand"
          : "border-border-strong text-transparent hover:border-brand/50",
        className,
      )}
    >
      <svg viewBox="0 0 12 12" className="size-2.5" fill="none" stroke="currentColor" strokeWidth={2.4}>
        <path d="M2.5 6.2 4.8 8.5 9.5 3.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  )
}
