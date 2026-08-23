"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { X, Sparkles, Terminal, ChevronRight, FileText, Lightbulb, StickyNote } from "lucide-react"
import { cn } from "@/lib/utils"
import { PriorityTag } from "@/components/ui/meta"
import { SelectField } from "@/components/ui/select"
import { TaskCheck, TaskStatusTag, ExecutorLabel, DueDate } from "@/components/tasks/task-primitives"
import { taskStatuses, executors, type Task, type TaskStatus } from "@/lib/tasks-data"

/** Label/value pair used in the drawer's property block. */
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <span className="text-[0.6875rem] text-subtle">{label}</span>
      {children}
    </div>
  )
}

function DrawerSection({
  title,
  meta,
  children,
}: {
  title: string
  meta?: string
  children: React.ReactNode
}) {
  return (
    <section className="flex flex-col gap-2.5">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="text-[0.8125rem] font-medium text-foreground">{title}</h3>
        {meta ? <span className="text-[0.6875rem] text-subtle tabular-nums">{meta}</span> : null}
      </div>
      {children}
    </section>
  )
}

const linkIcon = {
  decision: Lightbulb,
  file: FileText,
  note: StickyNote,
} as const

const linkLabel = {
  decision: "Решение",
  file: "Файл",
  note: "Заметка",
} as const

export function TaskDrawer({
  task,
  onClose,
  onToggleChecklistItem,
  onChangeStatus,
  onChangeExecutor,
  onAddChecklistItem,
  pipelineSlot,
}: {
  task: Task | null
  onClose: () => void
  onToggleChecklistItem: (taskId: string, itemId: string) => void
  onChangeStatus: (taskId: string, status: TaskStatus) => void
  onChangeExecutor: (taskId: string, executorId: string) => void
  onAddChecklistItem: (taskId: string, title: string) => void
  /** Agent Pipeline block, rendered only when the task has an execution. */
  pipelineSlot?: React.ReactNode
}) {
  const [checklistDraft, setChecklistDraft] = useState("")
  const [prototypeNotice, setPrototypeNotice] = useState<string | null>(null)

  // Escape closes the panel — expected for an overlay that keeps page context.
  useEffect(() => {
    if (!task) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [task, onClose])

  if (!task) return null

  const checklistDone = task.checklist?.filter((item) => item.done).length ?? 0
  const AgentIcon = task.run && task.executorId === "codex" ? Terminal : Sparkles

  return (
    <>
      {/* Scrim: mobile gets a full overlay, desktop keeps the page readable behind. */}
      <button
        type="button"
        aria-label="Закрыть задачу"
        onClick={onClose}
        className="fixed inset-0 z-40 bg-background/70 md:bg-background/40"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label={task.title}
        className={cn(
          "fixed z-50 flex flex-col bg-surface",
          // Mobile: full-screen sheet. Desktop: right-side panel.
          "inset-0 md:inset-y-0 md:right-0 md:left-auto md:w-[460px] md:border-l md:border-border",
        )}
      >
        <header className="flex shrink-0 items-start gap-3 px-4 pt-4 pb-3 md:px-5">
          <div className="min-w-0 flex-1">
            <h2 className="text-[0.9375rem] leading-snug font-semibold text-pretty text-foreground">{task.title}</h2>
            <Link
              href={`/projects/${task.projectSlug}`}
              className="mt-1 inline-flex items-center gap-0.5 rounded-md text-[0.6875rem] text-subtle transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60"
            >
              {task.projectName}
              <ChevronRight className="size-3" />
            </Link>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="grid size-9 shrink-0 place-items-center rounded-lg text-subtle transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60 md:size-8"
          >
            <X className="size-4" />
          </button>
        </header>

        <div className="flex min-h-0 flex-1 flex-col gap-7 overflow-y-auto px-4 pt-2 pb-6 md:px-5">
          {/* Live agent state sits first so you never have to hunt for it. */}
          {task.run ? (
            <div className="rounded-xl bg-elevated/70 p-3">
              <div className="flex items-start gap-2.5">
                <span className="mt-px grid size-7 shrink-0 place-items-center rounded-lg bg-surface text-muted-foreground">
                  <AgentIcon className="size-3.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[0.8125rem] leading-snug text-foreground">
                    <span className="font-medium">{task.run.status === "Выполняет" ? "Codex" : "Hermes"}</span>{" "}
                    {task.run.status.toLowerCase()} задачу
                    <span aria-hidden className="mx-1.5 text-subtle/70">
                      ·
                    </span>
                    <span className="text-muted-foreground tabular-nums">{task.run.elapsed}</span>
                  </p>
                  <p className="mt-1.5 text-[0.6875rem] text-subtle">Последнее:</p>
                  <p className="text-[0.75rem] leading-snug text-muted-foreground">{task.run.lastStep}</p>

                  <div className="mt-2 flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setPrototypeNotice("Подробный журнал появится после подключения Hermes")}
                      className="h-7 rounded-md px-2 text-[0.75rem] text-muted-foreground transition-colors outline-none hover:bg-surface hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60"
                    >
                      Подробнее
                    </button>
                    <button
                      type="button"
                      onClick={() => setPrototypeNotice("Остановка станет доступна после подключения исполнителя")}
                      className="h-7 rounded-md px-2 text-[0.75rem] text-subtle transition-colors outline-none hover:bg-danger/10 hover:text-danger focus-visible:ring-2 focus-visible:ring-ring/60"
                    >
                      Остановить
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* AI as two ordinary task actions, not an assistant panel. */
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPrototypeNotice("Запуск станет доступен после подключения Codex")}
                className="flex h-8 items-center gap-1.5 rounded-lg bg-brand-muted px-2.5 text-[0.8125rem] font-medium text-brand transition-colors outline-none hover:bg-brand/20 focus-visible:ring-2 focus-visible:ring-ring/60"
              >
                <Terminal className="size-3.5" />
                Запустить Codex
              </button>
              <button
                type="button"
                onClick={() => setPrototypeNotice("Вопрос будет отправлен после подключения Hermes")}
                className="flex h-8 items-center gap-1.5 rounded-lg bg-elevated px-2.5 text-[0.8125rem] text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60"
              >
                <Sparkles className="size-3.5" />
                Спросить Hermes
              </button>
            </div>
          )}

          {prototypeNotice ? (
            <div role="status" className="flex items-start justify-between gap-3 rounded-lg bg-brand-muted px-3 py-2 text-[0.75rem] leading-relaxed text-brand">
              <span>{prototypeNotice}</span>
              <button type="button" onClick={() => setPrototypeNotice(null)} className="shrink-0 font-medium">Понятно</button>
            </div>
          ) : null}

          {pipelineSlot}

          {/* Properties. Status and executor are locally editable. */}
          <div className="grid grid-cols-2 gap-x-4 gap-y-4">
            <Field label="Статус">
              <SelectField
                aria-label="Статус"
                size="sm"
                value={task.status}
                onValueChange={(value) => onChangeStatus(task.id, value as TaskStatus)}
                options={taskStatuses.map((status) => ({ value: status.id, label: status.label }))}
                className="border-transparent bg-elevated text-[0.8125rem] hover:border-transparent hover:bg-accent"
              />
            </Field>

            <Field label="Исполнитель">
              <SelectField
                aria-label="Исполнитель"
                size="sm"
                value={task.executorId}
                onValueChange={(value) => onChangeExecutor(task.id, value)}
                options={executors.map((executor) => ({ value: executor.id, label: executor.name }))}
                className="border-transparent bg-elevated text-[0.8125rem] hover:border-transparent hover:bg-accent"
              />
            </Field>

            <Field label="Приоритет">
              <span className="flex h-8 items-center">
                <PriorityTag priority={task.priority} />
              </span>
            </Field>

            <Field label="Срок">
              <span className="flex h-8 items-center">
                {task.due ? <DueDate due={task.due} className="text-[0.8125rem]" /> : <span className="text-[0.8125rem] text-subtle">—</span>}
              </span>
            </Field>
          </div>

          {task.description ? (
            <DrawerSection title="Описание">
              <p className="text-[0.8125rem] leading-relaxed text-muted-foreground">{task.description}</p>
            </DrawerSection>
          ) : null}

          <DrawerSection title="Чеклист" meta={task.checklist?.length ? `${checklistDone}/${task.checklist.length}` : undefined}>
              {task.checklist?.length ? <ul className="flex flex-col gap-0.5">
                {task.checklist.map((item) => (
                  <li key={item.id}>
                    <div className="flex items-center gap-2.5 rounded-lg px-1.5 py-2 transition-colors hover:bg-elevated/60 md:py-1.5">
                      <TaskCheck
                        checked={item.done}
                        onToggle={() => onToggleChecklistItem(task.id, item.id)}
                        label={item.title}
                      />
                      <span
                        className={cn(
                          "min-w-0 flex-1 text-[0.8125rem] leading-snug",
                          item.done ? "text-subtle line-through" : "text-foreground",
                        )}
                      >
                        {item.title}
                      </span>
                    </div>
                  </li>
                ))}
              </ul> : <p className="text-[0.75rem] text-subtle">Пунктов пока нет</p>}
              <form
                onSubmit={(event) => {
                  event.preventDefault()
                  const title = checklistDraft.trim()
                  if (!title) return
                  onAddChecklistItem(task.id, title)
                  setChecklistDraft("")
                }}
                className="flex items-center gap-2"
              >
                <input
                  value={checklistDraft}
                  onChange={(event) => setChecklistDraft(event.target.value)}
                  placeholder="Добавить пункт"
                  aria-label="Новый пункт чеклиста"
                  className="h-8 min-w-0 flex-1 rounded-lg border border-border bg-elevated px-2.5 text-[0.8125rem] text-foreground outline-none placeholder:text-subtle focus:border-ring focus:ring-3 focus:ring-ring/30"
                />
                <button type="submit" className="h-8 rounded-lg bg-elevated px-2.5 text-xs text-muted-foreground transition-colors hover:text-foreground">Добавить</button>
              </form>
            </DrawerSection>

          {/* Small preview of future Memory integration — intentionally minimal. */}
          {task.links && task.links.length > 0 ? (
            <DrawerSection title="Связано">
              <ul className="flex flex-col gap-1.5">
                {task.links.map((link) => {
                  const Icon = linkIcon[link.kind]
                  return (
                    <li key={link.id} className="flex items-start gap-2">
                      <Icon className="mt-0.5 size-3 shrink-0 text-subtle" />
                      <p className="min-w-0 text-[0.75rem] leading-snug text-muted-foreground">
                        <span className="text-subtle">{linkLabel[link.kind]}: </span>
                        {link.label}
                      </p>
                    </li>
                  )
                })}
              </ul>
            </DrawerSection>
          ) : null}

          {task.activity && task.activity.length > 0 ? (
            <DrawerSection title="История">
              <ul className="flex flex-col gap-1.5">
                {task.activity.map((event) => (
                  <li key={event.id} className="flex items-baseline gap-2.5">
                    <span className="w-12 shrink-0 text-[0.6875rem] text-subtle/80 tabular-nums">{event.at}</span>
                    <span className="min-w-0 text-[0.75rem] leading-snug text-subtle">{event.text}</span>
                  </li>
                ))}
              </ul>
            </DrawerSection>
          ) : null}

          <p className="flex items-center gap-2 text-[0.6875rem] text-subtle/70">
            <TaskStatusTag status={task.status} className="text-[0.6875rem] text-subtle/70" />
            <span aria-hidden>·</span>
            Создана {task.createdAt}
          </p>
        </div>
      </aside>
    </>
  )
}
