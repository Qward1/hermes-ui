"use client"

import { useMemo, useState } from "react"
import { Check, Plus } from "lucide-react"
import { cn } from "@/lib/utils"
import { RowList, Section } from "@/components/ui/section"
import { PriorityTag, ProjectTag } from "@/components/ui/meta"
import { CreateTaskSheet } from "@/components/tasks/create-task-sheet"
import { useTasks } from "@/components/tasks/tasks-store"
export function TasksToday() {
  const { tasks, toggleDone } = useTasks()
  const [createOpen, setCreateOpen] = useState(false)
  const todayTasks = useMemo(
    () => tasks.filter((task) => task.due?.bucket === "today" && task.executorId === "me"),
    [tasks],
  )
  const remaining = todayTasks.filter((task) => task.status !== "done").length

  return (
    <Section
      title="Сегодня"
      meta={`осталось ${remaining}`}
      action={
        <button type="button" onClick={() => setCreateOpen(true)} className="flex items-center gap-1 text-xs text-subtle transition-colors hover:text-foreground">
          <Plus className="size-3.5" />
          Задача
        </button>
      }
    >
      <RowList className="gap-0.5">
        {todayTasks.map((task) => {
          const isDone = task.status === "done"
          const isDoing = task.status === "doing" && !isDone
          const time = task.due?.label.includes(", ") ? task.due.label.split(", ")[1] : task.due?.label
          return (
            <li key={task.id}>
              <div className="flex items-center gap-3 rounded-lg px-3 py-2 transition-colors hover:bg-surface/80">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={isDone}
                  aria-label={`Отметить «${task.title}»`}
                  onClick={() => toggleDone(task.id)}
                  className={cn(
                    "grid size-[17px] shrink-0 place-items-center rounded-full border transition-colors",
                    isDone
                      ? "border-transparent bg-success/20 text-success"
                      : "border-border-strong text-transparent hover:border-brand hover:text-brand/40",
                  )}
                >
                  <Check className="size-3" strokeWidth={3} />
                </button>
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline gap-2">
                    <span className={cn("truncate text-sm", isDone ? "text-subtle line-through" : "text-foreground")}>{task.title}</span>
                    {isDoing ? <span className="shrink-0 text-[0.6875rem] font-medium text-brand">в работе</span> : null}
                  </span>
                  <ProjectTag name={task.projectName} className={cn("mt-px block text-[0.6875rem]", isDone && "text-subtle/70")} />
                </span>
                {!isDone ? <span className="hidden sm:inline"><PriorityTag priority={task.priority} /></span> : null}
                {time ? <span className={cn("shrink-0 text-[0.6875rem] tabular-nums", isDone ? "text-subtle/60" : "text-subtle")}>{time}</span> : null}
              </div>
            </li>
          )
        })}
      </RowList>
      <CreateTaskSheet open={createOpen} onClose={() => setCreateOpen(false)} />
    </Section>
  )
}
