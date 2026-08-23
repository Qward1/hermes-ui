"use client"

import { useState, type FormEvent } from "react"
import { X } from "lucide-react"
import { SelectField } from "@/components/ui/select"
import { useTasks } from "@/components/tasks/tasks-store"
import { executors, taskStatuses, type TaskStatus } from "@/lib/tasks-data"
import { services } from "@/data/services"
import type { Priority } from "@/lib/mock-data"

const projects = services.projects.list()

const priorities = [
  { value: "high", label: "Высокий" },
  { value: "medium", label: "Средний" },
  { value: "low", label: "Низкий" },
]

const dueBuckets = [
  { value: "today", label: "Сегодня" },
  { value: "week", label: "На этой неделе" },
  { value: "later", label: "Позже" },
  { value: "overdue", label: "Просрочено" },
]

export function CreateTaskSheet({
  open,
  onClose,
  defaultProjectSlug,
  onCreated,
}: {
  open: boolean
  onClose: () => void
  defaultProjectSlug?: string
  onCreated?: (id: string) => void
}) {
  const { createTask } = useTasks()
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [projectSlug, setProjectSlug] = useState(defaultProjectSlug ?? projects[0]?.slug ?? "hermes")
  const [status, setStatus] = useState<TaskStatus>("ready")
  const [priority, setPriority] = useState<Priority>("medium")
  const [executorId, setExecutorId] = useState("me")
  const [dueBucket, setDueBucket] = useState<"overdue" | "today" | "week" | "later">("today")

  if (!open) return null

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const cleanTitle = title.trim()
    if (!cleanTitle) return
    const task = createTask({
      title: cleanTitle,
      description: description.trim() || undefined,
      projectSlug,
      status,
      priority,
      executorId,
      dueBucket,
    })
    setTitle("")
    setDescription("")
    onCreated?.(task.id)
    onClose()
  }

  return (
    <>
      <button type="button" aria-label="Закрыть создание задачи" onClick={onClose} className="fixed inset-0 z-40 bg-background/70" />
      <aside role="dialog" aria-modal="true" aria-labelledby="create-task-title" className="fixed inset-x-0 bottom-0 z-50 flex max-h-[92dvh] flex-col rounded-t-2xl border-t border-border bg-surface md:inset-y-0 md:right-0 md:left-auto md:w-[440px] md:rounded-none md:border-t-0 md:border-l">
        <header className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
          <div className="flex flex-col gap-0.5">
            <h2 id="create-task-title" className="text-sm font-semibold text-foreground">Новая задача</h2>
            <p className="text-xs text-subtle">Добавится во все связанные представления</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Закрыть" className="grid size-8 place-items-center rounded-lg text-subtle transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60">
            <X className="size-4" />
          </button>
        </header>

        <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col overflow-y-auto">
          <div className="flex flex-col gap-5 px-5 py-5">
            <label className="flex flex-col gap-1.5 text-xs text-subtle">
              Название
              <input autoFocus required value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Что нужно сделать?" className="h-10 rounded-lg border border-border bg-elevated px-3 text-sm text-foreground outline-none placeholder:text-subtle focus:border-ring focus:ring-3 focus:ring-ring/30" />
            </label>
            <label className="flex flex-col gap-1.5 text-xs text-subtle">
              Описание
              <textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={4} placeholder="Контекст и ожидаемый результат" className="resize-none rounded-lg border border-border bg-elevated px-3 py-2.5 text-sm leading-relaxed text-foreground outline-none placeholder:text-subtle focus:border-ring focus:ring-3 focus:ring-ring/30" />
            </label>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5 text-xs text-subtle">Проект<SelectField value={projectSlug} onValueChange={setProjectSlug} options={projects.map((project) => ({ value: project.slug, label: project.name }))} /></label>
              <label className="flex flex-col gap-1.5 text-xs text-subtle">Статус<SelectField value={status} onValueChange={(value) => setStatus(value as TaskStatus)} options={taskStatuses.map((item) => ({ value: item.id, label: item.label }))} /></label>
              <label className="flex flex-col gap-1.5 text-xs text-subtle">Приоритет<SelectField value={priority} onValueChange={(value) => setPriority(value as Priority)} options={priorities} /></label>
              <label className="flex flex-col gap-1.5 text-xs text-subtle">Исполнитель<SelectField value={executorId} onValueChange={setExecutorId} options={executors.map((item) => ({ value: item.id, label: item.name }))} /></label>
              <label className="flex flex-col gap-1.5 text-xs text-subtle sm:col-span-2">Срок<SelectField value={dueBucket} onValueChange={(value) => setDueBucket(value as typeof dueBucket)} options={dueBuckets} /></label>
            </div>
          </div>
          <footer className="mt-auto flex justify-end gap-2 border-t border-border px-5 py-4">
            <button type="button" onClick={onClose} className="h-9 rounded-lg px-3 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground">Отмена</button>
            <button type="submit" className="h-9 rounded-lg bg-brand px-3 text-sm font-medium text-brand-foreground transition-opacity hover:opacity-90">Создать задачу</button>
          </footer>
        </form>
      </aside>
    </>
  )
}
