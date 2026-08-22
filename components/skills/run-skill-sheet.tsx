"use client"

import { useEffect, useState } from "react"
import { Check, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { projects } from "@/lib/projects-data"
import { agentNameById, projectNameBySlug, type Skill } from "@/lib/skills-data"
import type { SkillRunResult } from "@/components/skills/skills-store"

const inputClass =
  "h-9 w-full rounded-lg border border-input bg-surface px-2.5 text-[0.8125rem] text-foreground transition-colors outline-none placeholder:text-subtle focus-visible:ring-2 focus-visible:ring-ring/60"

export function RunSkillSheet({
  skill,
  onClose,
  onRun,
}: {
  skill: Skill | null
  onClose: () => void
  onRun: (input: { payload: string; executor: string; projectSlug?: string }) => SkillRunResult
}) {
  const [payload, setPayload] = useState("")
  const [projectSlug, setProjectSlug] = useState("")
  const [executor, setExecutor] = useState("auto")
  const [result, setResult] = useState<SkillRunResult | null>(null)

  useEffect(() => {
    if (!skill) return
    setPayload("")
    setProjectSlug("")
    setExecutor("auto")
    setResult(null)
  }, [skill])

  useEffect(() => {
    if (!skill) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [skill, onClose])

  if (!skill) return null

  // "Auto" lets Hermes pick; otherwise the user names the agent explicitly.
  const executorOptions = [
    { value: "auto", label: "Auto — Hermes выберет" },
    ...skill.agentIds.map((id) => ({ value: id, label: agentNameById(id) })),
  ]

  const submit = () => {
    const name = executor === "auto" ? "Hermes" : agentNameById(executor)
    setResult(onRun({ payload, executor: name, projectSlug: projectSlug || undefined }))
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
        aria-label={`Запустить ${skill.name}`}
        className="fixed inset-x-0 bottom-0 z-[70] flex max-h-[92dvh] flex-col rounded-t-xl border-t border-border bg-surface md:inset-0 md:m-auto md:h-fit md:max-w-md md:rounded-xl md:border"
      >
        <header className="flex shrink-0 items-start gap-3 px-4 pt-4 pb-3 md:px-5">
          <div className="min-w-0 flex-1">
            <p className="text-[0.6875rem] text-subtle">Запуск навыка</p>
            <h2 className="mt-0.5 text-[0.9375rem] leading-snug font-semibold text-pretty text-foreground">
              Запустить {skill.name}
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
                <p className="text-[0.8125rem] font-medium text-foreground">Навык выполнен</p>
                <p className="text-[0.75rem] leading-relaxed text-muted-foreground">
                  {result.executor} обработал запрос. Результат добавлен в историю навыка.
                </p>
              </div>
            </div>

            <dl className="flex flex-col divide-y divide-border/60">
              <div className="flex items-baseline justify-between gap-3 py-2">
                <dt className="text-[0.75rem] text-subtle">Исполнитель</dt>
                <dd className="text-[0.75rem] text-foreground">{result.executor}</dd>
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
            </dl>

            <div className="flex flex-col gap-1.5">
              <p className="text-[0.75rem] font-medium text-foreground">Что обработано</p>
              <p className="rounded-lg bg-elevated/60 px-3 py-2.5 text-[0.75rem] leading-relaxed text-muted-foreground">
                {result.summary}
              </p>
            </div>
          </div>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pt-1 pb-6 md:px-5">
            <label className="flex flex-col gap-1.5">
              <span className="text-[0.75rem] font-medium text-foreground">Что обработать?</span>
              <textarea
                value={payload}
                onChange={(event) => setPayload(event.target.value)}
                rows={5}
                placeholder="Вставьте текст, ссылку или описание задачи"
                className="w-full resize-none rounded-lg border border-input bg-surface px-2.5 py-2 text-[0.8125rem] leading-relaxed text-foreground transition-colors outline-none placeholder:text-subtle focus-visible:ring-2 focus-visible:ring-ring/60"
              />
            </label>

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

            <label className="flex flex-col gap-1.5">
              <span className="text-[0.75rem] font-medium text-foreground">Исполнитель</span>
              <select
                value={executor}
                onChange={(event) => setExecutor(event.target.value)}
                className={inputClass}
              >
                {executorOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}

        <footer className="flex shrink-0 items-center gap-2 border-t border-border px-4 py-3 md:px-5">
          {result ? (
            <Button size="sm" onClick={onClose} className="min-w-24 flex-1 sm:flex-none">
              Готово
            </Button>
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
