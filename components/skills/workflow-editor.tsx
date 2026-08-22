"use client"

import { useEffect, useState } from "react"
import { ArrowDown, ArrowUp, Plus, Trash2, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { agents } from "@/lib/agents-data"
import { projects } from "@/lib/projects-data"
import { emptyWorkflow, type Skill, type Workflow, type WorkflowStep } from "@/lib/skills-data"

const inputClass =
  "h-9 w-full rounded-lg border border-input bg-surface px-2.5 text-[0.8125rem] text-foreground transition-colors outline-none placeholder:text-subtle focus-visible:ring-2 focus-visible:ring-ring/60"

/** Small square control, matching the pipeline plan editor. */
function IconAction({
  label,
  onClick,
  disabled,
  danger,
  children,
}: {
  label: string
  onClick: () => void
  disabled?: boolean
  danger?: boolean
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "grid size-8 place-items-center rounded-md transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60 disabled:opacity-40",
        danger
          ? "text-subtle hover:bg-danger/10 hover:text-danger"
          : "text-subtle hover:bg-surface hover:text-foreground",
      )}
    >
      {children}
    </button>
  )
}

let stepSeq = 0

export function WorkflowEditor({
  open,
  workflow,
  skills,
  onClose,
  onSave,
}: {
  open: boolean
  workflow: Workflow | null
  skills: Skill[]
  onClose: () => void
  onSave: (workflow: Workflow) => void
}) {
  const [draft, setDraft] = useState<Workflow>(() => workflow ?? emptyWorkflow())

  useEffect(() => {
    if (open) setDraft(workflow ?? emptyWorkflow())
  }, [open, workflow])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, onClose])

  if (!open) return null

  const editing = Boolean(workflow)
  const valid = draft.name.trim().length > 0 && draft.steps.length > 0

  const patch = (next: Partial<Workflow>) => setDraft((current) => ({ ...current, ...next }))

  const patchStep = (index: number, next: Partial<WorkflowStep>) => {
    const steps = [...draft.steps]
    steps[index] = { ...steps[index], ...next }
    patch({ steps })
  }

  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction
    if (target < 0 || target >= draft.steps.length) return
    const steps = [...draft.steps]
    ;[steps[index], steps[target]] = [steps[target], steps[index]]
    patch({ steps })
  }

  const addStep = () => {
    const step: WorkflowStep = {
      id: `step-${Date.now()}-${stepSeq++}`,
      agentId: agents[0]?.id ?? "hermes",
      title: "",
    }
    patch({ steps: [...draft.steps, step] })
  }

  const toggleProject = (slug: string) =>
    patch({
      projectSlugs: draft.projectSlugs.includes(slug)
        ? draft.projectSlugs.filter((entry) => entry !== slug)
        : [...draft.projectSlugs, slug],
    })

  return (
    <>
      <button
        type="button"
        aria-label="Закрыть форму"
        onClick={onClose}
        className="fixed inset-0 z-40 bg-background/70 md:bg-background/40"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label={editing ? "Редактировать workflow" : "Новый workflow"}
        className="fixed inset-0 z-50 flex flex-col bg-surface md:inset-y-0 md:right-0 md:left-auto md:w-[520px] md:border-l md:border-border"
      >
        <header className="flex shrink-0 items-start gap-3 px-4 pt-4 pb-3 md:px-5">
          <div className="min-w-0 flex-1">
            <h2 className="text-[0.9375rem] font-semibold text-foreground">
              {editing ? "Редактировать workflow" : "Новый workflow"}
            </h2>
            <p className="mt-1 text-[0.75rem] leading-relaxed text-muted-foreground">
              Последовательность шагов, которую можно запускать повторно.
            </p>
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

        <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 pt-2 pb-6 md:px-5">
          <label className="flex flex-col gap-1.5">
            <span className="text-[0.75rem] font-medium text-foreground">Название</span>
            <input
              value={draft.name}
              onChange={(event) => patch({ name: event.target.value })}
              placeholder="Например, Build & Push Docker"
              className={inputClass}
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-[0.75rem] font-medium text-foreground">Описание</span>
            <textarea
              value={draft.description}
              onChange={(event) => patch({ description: event.target.value })}
              rows={2}
              placeholder="Что делает этот процесс"
              className="w-full resize-none rounded-lg border border-input bg-surface px-2.5 py-2 text-[0.8125rem] leading-relaxed text-foreground transition-colors outline-none placeholder:text-subtle focus-visible:ring-2 focus-visible:ring-ring/60"
            />
          </label>

          <section className="flex flex-col gap-2">
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="text-[0.8125rem] font-medium text-foreground">Шаги</h3>
              <span className="text-[0.6875rem] text-subtle tabular-nums">{draft.steps.length}</span>
            </div>

            {draft.steps.length === 0 ? (
              <p className="rounded-lg bg-elevated/40 px-3 py-2.5 text-[0.75rem] leading-relaxed text-subtle">
                Добавьте хотя бы один шаг: агент и что он должен сделать.
              </p>
            ) : (
              <ol className="flex flex-col gap-2">
                {draft.steps.map((step, index) => (
                  <li key={step.id} className="flex flex-col gap-2 rounded-lg bg-elevated/60 p-2.5">
                    <div className="flex items-center gap-2">
                      <span className="w-3.5 shrink-0 text-[0.6875rem] text-subtle tabular-nums">
                        {index + 1}
                      </span>

                      <select
                        aria-label={`Агент шага ${index + 1}`}
                        value={step.agentId}
                        onChange={(event) => patchStep(index, { agentId: event.target.value })}
                        className="h-8 min-w-0 flex-1 rounded-md bg-surface px-1.5 text-[0.8125rem] text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
                      >
                        {agents.map((agent) => (
                          <option key={agent.id} value={agent.id}>
                            {agent.name}
                          </option>
                        ))}
                      </select>

                      <div className="flex shrink-0 items-center gap-0.5">
                        <IconAction
                          label={`Выше: шаг ${index + 1}`}
                          disabled={index === 0}
                          onClick={() => move(index, -1)}
                        >
                          <ArrowUp className="size-3.5" />
                        </IconAction>
                        <IconAction
                          label={`Ниже: шаг ${index + 1}`}
                          disabled={index === draft.steps.length - 1}
                          onClick={() => move(index, 1)}
                        >
                          <ArrowDown className="size-3.5" />
                        </IconAction>
                        <IconAction
                          label={`Удалить шаг ${index + 1}`}
                          onClick={() => patch({ steps: draft.steps.filter((_, i) => i !== index) })}
                          danger
                        >
                          <Trash2 className="size-3.5" />
                        </IconAction>
                      </div>
                    </div>

                    <input
                      aria-label={`Что делает шаг ${index + 1}`}
                      value={step.title}
                      onChange={(event) => patchStep(index, { title: event.target.value })}
                      placeholder="Что нужно сделать"
                      className="h-8 w-full rounded-md bg-surface px-2 text-[0.8125rem] text-foreground outline-none placeholder:text-subtle focus-visible:ring-2 focus-visible:ring-ring/60"
                    />

                    <input
                      aria-label={`Уточнение для шага ${index + 1}`}
                      value={step.instruction ?? ""}
                      onChange={(event) => patchStep(index, { instruction: event.target.value || undefined })}
                      placeholder="Уточнение — не обязательно"
                      className="h-8 w-full rounded-md bg-surface px-2 text-[0.75rem] text-muted-foreground outline-none placeholder:text-subtle focus-visible:ring-2 focus-visible:ring-ring/60"
                    />

                    <select
                      aria-label={`Навык для шага ${index + 1}`}
                      value={step.skillId ?? ""}
                      onChange={(event) => patchStep(index, { skillId: event.target.value || undefined })}
                      className="h-8 w-full rounded-md bg-surface px-1.5 text-[0.75rem] text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
                    >
                      <option value="">Без навыка</option>
                      {skills.map((skill) => (
                        <option key={skill.id} value={skill.id}>
                          {skill.name}
                        </option>
                      ))}
                    </select>
                  </li>
                ))}
              </ol>
            )}

            <Button variant="ghost" size="sm" onClick={addStep} className="self-start px-2.5">
              <Plus className="size-3.5" />
              Добавить шаг
            </Button>
          </section>

          <div className="flex flex-col gap-1.5">
            <span className="text-[0.75rem] font-medium text-foreground">Проекты</span>
            <p className="text-[0.6875rem] leading-relaxed text-subtle">
              Если ничего не выбрано — workflow доступен во всех проектах.
            </p>
            <div className="flex flex-wrap gap-1.5">
              {projects.map((project) => {
                const active = draft.projectSlugs.includes(project.slug)
                return (
                  <button
                    key={project.slug}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleProject(project.slug)}
                    className={cn(
                      "inline-flex h-8 items-center rounded-lg px-2.5 text-[0.75rem] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
                      active
                        ? "bg-brand-muted text-brand"
                        : "bg-elevated text-muted-foreground hover:bg-accent hover:text-foreground",
                    )}
                  >
                    {project.name}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        <footer className="flex shrink-0 items-center gap-2 border-t border-border px-4 py-3 md:px-5">
          <Button
            size="sm"
            disabled={!valid}
            onClick={() => onSave(draft)}
            className="min-w-24 flex-1 sm:flex-none"
          >
            Сохранить
          </Button>
          <Button variant="ghost" size="sm" onClick={onClose} className="min-w-20 flex-1 sm:flex-none">
            Отмена
          </Button>
        </footer>
      </aside>
    </>
  )
}
