"use client"

import { cn } from "@/lib/utils"
import { PriorityTag } from "@/components/ui/meta"
import { DueDate, ExecutorLabel, RunIndicator } from "@/components/tasks/task-primitives"
import type { Task } from "@/lib/tasks-data"

/**
 * Board card. Deliberately compact so a 1440px screen shows many tasks at once —
 * title, project, then a single meta line.
 */
function isInteractiveTarget(target: EventTarget | null) {
  return target instanceof Element && Boolean(target.closest("button, a, input, select, textarea, [role='checkbox']"))
}

export function TaskCard({
  task,
  selected,
  onOpen,
  dragging,
  onDragStart,
  onDragEnd,
}: {
  task: Task
  selected?: boolean
  onOpen: (id: string) => void
  dragging?: boolean
  onDragStart?: (id: string) => void
  onDragEnd?: () => void
}) {
  const isDone = task.status === "done"

  return (
    <article
      role="button"
      tabIndex={0}
      draggable={Boolean(onDragStart)}
      onDragStart={() => onDragStart?.(task.id)}
      onDragEnd={onDragEnd}
      onClick={(event) => {
        if (!isInteractiveTarget(event.target)) onOpen(task.id)
      }}
      onKeyDown={(event) => {
        if (!isInteractiveTarget(event.target) && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault()
          onOpen(task.id)
        }
      }}
      className={cn(
        "cursor-pointer rounded-lg bg-surface px-2.5 py-2 transition-colors outline-none",
        "hover:bg-elevated focus-visible:ring-2 focus-visible:ring-ring/60",
        selected && "bg-elevated ring-1 ring-brand/40",
        dragging && "opacity-40",
      )}
    >
      <p
        className={cn(
          "text-[0.8125rem] leading-snug text-pretty",
          isDone ? "text-subtle line-through" : "text-foreground",
        )}
      >
        {task.title}
      </p>

      <p className="mt-1 truncate text-[0.6875rem] text-subtle">{task.projectName}</p>

      <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
        {!isDone ? <PriorityTag priority={task.priority} /> : null}
        <ExecutorLabel executorId={task.executorId} />
        <DueDate due={task.due} />
      </div>

      {task.run ? <RunIndicator run={task.run} className="mt-1.5" /> : null}
    </article>
  )
}
