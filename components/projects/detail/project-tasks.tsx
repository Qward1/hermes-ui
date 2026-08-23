"use client"

import { useMemo, useState } from "react"
import { Plus } from "lucide-react"
import { Section } from "@/components/ui/section"
import { TaskRow } from "@/components/tasks/task-row"
import { TaskDrawer } from "@/components/tasks/task-drawer"
import { CreateTaskSheet } from "@/components/tasks/create-task-sheet"
import { useTasks } from "@/components/tasks/tasks-store"

export function ProjectTasks({ projectSlug }: { projectSlug: string }) {
  const { tasks, toggleDone, changeStatus, changeExecutor, toggleChecklistItem, addChecklistItem } = useTasks()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [createOpen, setCreateOpen] = useState(false)
  const projectTasks = useMemo(() => tasks.filter((task) => task.projectSlug === projectSlug), [tasks, projectSlug])
  const selectedTask = projectTasks.find((task) => task.id === selectedId) ?? null
  const active = projectTasks.filter((task) => task.status !== "done")
  const closed = projectTasks.filter((task) => task.status === "done")

  return (
    <>
      <div className="flex max-w-[820px] flex-col gap-6">
        <div className="flex items-center justify-between gap-3 px-2">
          <p className="text-sm text-muted-foreground"><span className="tabular-nums">{active.length}</span> активных задач</p>
          <button type="button" onClick={() => setCreateOpen(true)} className="flex h-8 items-center gap-1.5 rounded-lg bg-brand px-2.5 text-[0.8125rem] font-medium text-brand-foreground transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring/60">
            <Plus className="size-3.5" />
            Новая задача
          </button>
        </div>

        {active.length ? (
          <Section title="В работе" meta={String(active.length)}>
            <ul className="flex flex-col">
              {active.map((task) => <TaskRow key={task.id} task={task} selected={selectedId === task.id} onOpen={setSelectedId} onToggleDone={toggleDone} showProject={false} />)}
            </ul>
          </Section>
        ) : <p className="rounded-xl bg-surface/60 px-4 py-10 text-center text-sm text-subtle">Активных задач нет</p>}

        {closed.length ? (
          <Section title="Завершено" meta={String(closed.length)}>
            <ul className="flex flex-col">
              {closed.map((task) => <TaskRow key={task.id} task={task} selected={selectedId === task.id} onOpen={setSelectedId} onToggleDone={toggleDone} showProject={false} />)}
            </ul>
          </Section>
        ) : null}
      </div>

      <TaskDrawer task={selectedTask} onClose={() => setSelectedId(null)} onToggleChecklistItem={toggleChecklistItem} onChangeStatus={changeStatus} onChangeExecutor={changeExecutor} onAddChecklistItem={addChecklistItem} />
      <CreateTaskSheet open={createOpen} onClose={() => setCreateOpen(false)} defaultProjectSlug={projectSlug} onCreated={setSelectedId} />
    </>
  )
}
