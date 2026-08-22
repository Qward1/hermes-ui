"use client"

import { cn } from "@/lib/utils"
import { TaskCard } from "@/components/tasks/task-card"
import type { Task, TaskStatus } from "@/lib/tasks-data"

/** One board column. Header is quiet text + count; no colored column chrome. */
export function TaskColumn({
  label,
  status,
  tasks,
  selectedId,
  onOpen,
  draggingId,
  onDragStart,
  onDragEnd,
  onDropTask,
}: {
  label: string
  status: TaskStatus
  tasks: Task[]
  selectedId: string | null
  onOpen: (id: string) => void
  draggingId: string | null
  onDragStart: (id: string) => void
  onDragEnd: () => void
  onDropTask: (id: string, status: TaskStatus) => void
}) {
  const isDropTarget = draggingId !== null

  return (
    <section
      aria-label={label}
      onDragOver={(event) => {
        if (isDropTarget) event.preventDefault()
      }}
      onDrop={(event) => {
        event.preventDefault()
        if (draggingId) onDropTask(draggingId, status)
      }}
      className={cn(
        "flex min-w-0 flex-col rounded-xl p-1.5 transition-colors",
        isDropTarget ? "bg-surface/40" : "bg-transparent",
      )}
    >
      <header className="flex items-baseline justify-between gap-2 px-1.5 pt-1 pb-2">
        <h3 className="truncate text-[0.6875rem] font-medium tracking-wide text-muted-foreground uppercase">{label}</h3>
        <span className="shrink-0 text-[0.6875rem] text-subtle tabular-nums">{tasks.length}</span>
      </header>

      <div className="flex flex-col gap-1.5">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            selected={selectedId === task.id}
            onOpen={onOpen}
            dragging={draggingId === task.id}
            onDragStart={onDragStart}
            onDragEnd={onDragEnd}
          />
        ))}

        {tasks.length === 0 ? (
          <p className="px-1.5 py-6 text-center text-[0.6875rem] text-subtle/70">Пусто</p>
        ) : null}
      </div>
    </section>
  )
}
