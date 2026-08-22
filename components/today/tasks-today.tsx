"use client"

import { useState } from "react"
import { Check, Plus } from "lucide-react"
import { cn } from "@/lib/utils"
import { RowList, Section } from "@/components/ui/section"
import { PriorityTag, ProjectTag } from "@/components/ui/meta"
import { todayTasks } from "@/lib/mock-data"

export function TasksToday() {
  const [done, setDone] = useState<string[]>(todayTasks.filter((t) => t.state === "done").map((t) => t.id))

  const toggle = (id: string) =>
    setDone((current) => (current.includes(id) ? current.filter((x) => x !== id) : [...current, id]))

  const remaining = todayTasks.length - done.length

  return (
    <Section
      title="Сегодня"
      meta={`осталось ${remaining}`}
      action={
        <button
          type="button"
          className="flex items-center gap-1 text-xs text-subtle transition-colors hover:text-foreground"
        >
          <Plus className="size-3.5" />
          Задача
        </button>
      }
    >
      <RowList className="gap-0.5">
        {todayTasks.map((task) => {
          const isDone = done.includes(task.id)
          const isDoing = task.state === "doing" && !isDone
          return (
            <li key={task.id}>
              <div className="flex items-center gap-3 rounded-lg px-3 py-2 transition-colors hover:bg-surface/80">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={isDone}
                  aria-label={`Отметить «${task.title}»`}
                  onClick={() => toggle(task.id)}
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
                    <span
                      className={cn(
                        "truncate text-sm",
                        isDone ? "text-subtle line-through" : "text-foreground",
                      )}
                    >
                      {task.title}
                    </span>
                    {isDoing ? (
                      <span className="shrink-0 text-[11px] font-medium text-brand">в работе</span>
                    ) : null}
                  </span>
                  <ProjectTag
                    name={task.project}
                    className={cn("mt-px block text-[11px]", isDone && "text-subtle/70")}
                  />
                </span>

                {task.priority && !isDone ? (
                  <span className="hidden sm:inline">
                    <PriorityTag priority={task.priority} />
                  </span>
                ) : null}

                {task.time ? (
                  <span
                    className={cn(
                      "shrink-0 text-[11px] tabular-nums",
                      isDone ? "text-subtle/60" : "text-subtle",
                    )}
                  >
                    {task.time}
                  </span>
                ) : null}
              </div>
            </li>
          )
        })}
      </RowList>
    </Section>
  )
}
