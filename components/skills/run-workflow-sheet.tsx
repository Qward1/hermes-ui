"use client"

import { useEffect, useState } from "react"
import { Check, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { projects } from "@/lib/projects-data"
import { chainLabel, projectNameBySlug, stepsLabel, type Workflow } from "@/lib/skills-data"
import type { WorkflowRunResult } from "@/components/skills/skills-store"

const inputClass =
  "h-9 w-full rounded-lg border border-input bg-surface px-2.5 text-[0.8125rem] text-foreground transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60"

export function RunWorkflowSheet({
  workflow,
  onClose,
  onLaunch,
  onOpenPipeline,
}: {
  workflow: Workflow | null
  onClose: () => void
  onLaunch: (input: { projectSlug?: string; taskId?: string }) => WorkflowRunResult | undefined
  onOpenPipeline: () => void
}) {
  const [projectSlug, setProjectSlug] = useState("")
  const [asTask, setAsTask] = useState(true)
  const [result, setResult] = useState<WorkflowRunResult | null>(null)

  useEffect(() => {
    if (!workflow) return
    setProjectSlug(workflow.projectSlugs[0] ?? "")
    setAsTask(true)
    setResult(null)
  }, [workflow])

  useEffect(() => {
    if (!workflow) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [workflow, onClose])

  if (!workflow) return null

  const submit = () => {
    const launched = onLaunch({
      projectSlug: projectSlug || undefined,
      // Mock task id — the Pipeline section owns real task creation.
      taskId: asTask ? `T-${Math.floor(Math.random() * 900 + 100)}` : undefined,
    })
    if (launched) setResult(launched)
  }

  return (
    <>
      <button
        type="button"
        aria-label="Закрыть запуск"
        onClick={onClose}
        className="fixed inset-0 z-[60] bg-background/70 md:bg-background/40"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`Запустить ${workflow.name}`}
        className="fixed inset-x-0 bottom-0 z-[70] flex max-h-[92dvh] flex-col rounded-t-xl border-t border-border bg-surface md:inset-0 md:m-auto md:h-fit md:max-w-md md:rounded-xl md:border"
      >
        <header className="flex shrink-0 items-start gap-3 px-4 pt-4 pb-3 md:px-5">
          <div className="min-w-0 flex-1">
            <p className="text-[0.6875rem] text-subtle">Запуск workflow</p>
            <h2 className="mt-0.5 text-[0.9375rem] leading-snug font-semibold text-pretty text-foreground">
              {workflow.name}
            </h2>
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

        {result ? (
          <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pt-1 pb-6 md:px-5">
            <div className="flex items-start gap-2.5 rounded-lg bg-elevated/60 px-3 py-2.5">
              <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-success/15 text-success">
                <Check className="size-3" />
              </span>
              <div className="flex min-w-0 flex-col gap-0.5">
                <p className="text-[0.8125rem] font-medium text-foreground">Workflow запущен</p>
                <p className="text-[0.75rem] leading-relaxed text-muted-foreground">
                  {result.taskId
                    ? "Создана задача в пайплайне — за ходом можно следить там."
                    : "Шаги выполняются последовательно."}
                </p>
              </div>
            </div>

            <dl className="flex flex-col divide-y divide-border/60">
              <div className="flex items-baseline justify-between gap-3 py-2">
                <dt className="text-[0.75rem] text-subtle">Цепочка</dt>
                <dd className="min-w-0 text-right text-[0.75rem] text-foreground">{result.chain}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3 py-2">
                <dt className="text-[0.75rem] text-subtle">Время</dt>
                <dd className="text-[0.75rem] text-foreground tabular-nums">{result.at}</dd>
              </div>
              {result.projectSlug ? (
                <div className="flex items-baseline justify-between gap-3 py-2">
                  <dt className="text-[0.75rem] text-subtle">Проект</dt>
                  <dd className="text-[0.75rem] text-foreground">{projectNameBySlug(result.projectSlug)}</dd>
                </div>
              ) : null}
              {result.taskId ? (
                <div className="flex items-baseline justify-between gap-3 py-2">
                  <dt className="text-[0.75rem] text-subtle">Задача</dt>
                  <dd className="text-[0.75rem] text-foreground tabular-nums">{result.taskId}</dd>
                </div>
              ) : null}
            </dl>
          </div>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pt-1 pb-6 md:px-5">
            <div className="flex flex-col gap-1.5">
              <p className="text-[0.75rem] font-medium text-foreground">Что будет выполнено</p>
              <p className="rounded-lg bg-elevated/60 px-3 py-2.5 text-[0.75rem] leading-relaxed text-muted-foreground">
                {chainLabel(workflow.steps)}
              </p>
              <p className="text-[0.6875rem] text-subtle">{stepsLabel(workflow.steps.length)}</p>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-[0.75rem] font-medium text-foreground">
                Проект <span className="font-normal text-subtle">— не обязательно</span>
              </span>
              <select
                value={projectSlug}
                onChange={(event) => setProjectSlug(event.target.value)}
                className={inputClass}
              >
                <option value="">Без проекта</option>
                {projects.map((project) => (
                  <option key={project.slug} value={project.slug}>
                    {project.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex items-start gap-2.5 rounded-lg bg-elevated/40 px-3 py-2.5">
              <input
                type="checkbox"
                checked={asTask}
                onChange={(event) => setAsTask(event.target.checked)}
                className="mt-0.5 size-4 shrink-0 accent-brand"
              />
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="text-[0.8125rem] font-medium text-foreground">Создать задачу в пайплайне</span>
                <span className="text-[0.6875rem] leading-relaxed text-muted-foreground">
                  Ход выполнения будет виден в разделе «Задачи».
                </span>
              </span>
            </label>
          </div>
        )}

        <footer className="flex shrink-0 items-center gap-2 border-t border-border px-4 py-3 md:px-5">
          {result ? (
            <>
              {result.taskId ? (
                <Button
                  size="sm"
                  onClick={() => {
                    onClose()
                    onOpenPipeline()
                  }}
                  className="min-w-32 flex-1 sm:flex-none"
                >
                  Открыть в пайплайне
                </Button>
              ) : null}
              <Button
                variant={result.taskId ? "ghost" : "default"}
                size="sm"
                onClick={onClose}
                className="min-w-20 flex-1 sm:flex-none"
              >
                Готово
              </Button>
            </>
          ) : (
            <>
              <Button size="sm" onClick={submit} className="min-w-24 flex-1 sm:flex-none">
                Запустить
              </Button>
              <Button variant="ghost" size="sm" onClick={onClose} className="min-w-20 flex-1 sm:flex-none">
                Отмена
              </Button>
            </>
          )}
        </footer>
      </aside>
    </>
  )
}
