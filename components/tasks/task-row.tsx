"use client"

import { cn } from "@/lib/utils"
import { PriorityTag, ProjectTag } from "@/components/ui/meta"
import { TaskCheck, DueDate, ExecutorLabel, RunIndicator } from "@/components/tasks/task-primitives"
import type { Task } from "@/lib/tasks-data"

/**
 * One line per task. Only the fields that help you decide what to do next —
 * project, due, priority, executor, and a live run state when one exists.
 */
function isInteractiveTarget(target: EventTarget | null) {
  return target instanceof Element && Boolean(target.closest("button, a, input, select, textarea, [role='checkbox']"))
}

export function TaskRow({
  task,
  selected,
  onOpen,
  onToggleDone,
  showProject = true,
}: {
  task: Task
  selected?: boolean
  onOpen: (id: string) => void
  onToggleDone: (id: string) => void
  showProject?: boolean
}) {
  const isDone = task.status === "done"

  return (
    <li>
      <div
        role="button"
        tabIndex={0}
        aria-current={selected ? "true" : undefined}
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
          "flex cursor-pointer items-center gap-3 rounded-lg px-3.5 py-2 transition-colors outline-none",
          "hover:bg-elevated/60 focus-visible:ring-2 focus-visible:ring-ring/60",
          selected && "bg-elevated/80",
        )}
      >
        <TaskCheck checked={isDone} onToggle={() => onToggleDone(task.id)} label={task.title} />

        <span className="min-w-0 flex-1">
          <span
            className={cn(
              "block truncate text-[0.8125rem] leading-snug",
              isDone ? "text-subtle line-through" : "text-foreground",
            )}
          >
            {task.title}
          </span>

          <span className="mt-px flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            {showProject ? (
              <ProjectTag name={task.projectName} className={cn("text-[0.6875rem]", isDone && "text-subtle/70")} />
            ) : null}
            {/* Due repeats here on mobile where the right-side column is hidden. */}
            {task.due && !isDone ? <DueDate due={task.due} className="sm:hidden" /> : null}
            {task.run ? <RunIndicator run={task.run} className="sm:hidden" /> : null}
          </span>
        </span>

        <span className="hidden shrink-0 items-center gap-3 sm:flex">
          {task.run ? <RunIndicator run={task.run} /> : null}
          {!isDone ? <PriorityTag priority={task.priority} /> : null}
          <ExecutorLabel executorId={task.executorId} className="min-w-[52px] justify-end" />
          <span className="min-w-[92px] text-right">
            <DueDate due={task.due} />
          </span>
        </span>
      </div>
    </li>
  )
}
