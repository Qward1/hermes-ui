"use client"

import { useEffect, useState } from "react"
import { X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import {
  availableModels,
  availableSkills,
  availableTools,
  emptyAgent,
  type Agent,
  type AgentModel,
  type AgentTool,
} from "@/lib/agents-data"
import { projects } from "@/lib/projects-data"

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[0.6875rem] text-subtle">{label}</span>
      {children}
      {hint ? <p className="text-[0.6875rem] leading-relaxed text-subtle">{hint}</p> : null}
    </div>
  )
}

const inputClass =
  "h-9 w-full rounded-lg border border-input bg-surface px-2.5 text-[0.8125rem] text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/60"

/** Multi-select as toggle chips — no hidden Hermes internals exposed. */
function Toggles<T extends string>({
  options,
  selected,
  onToggle,
}: {
  options: readonly T[]
  selected: T[]
  onToggle: (value: T) => void
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((option) => {
        const active = selected.includes(option)
        return (
          <button
            key={option}
            type="button"
            aria-pressed={active}
            onClick={() => onToggle(option)}
            className={cn(
              "rounded-md px-2.5 py-1.5 text-[0.75rem] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
              active
                ? "bg-brand-muted text-brand"
                : "bg-elevated/60 text-muted-foreground hover:bg-elevated hover:text-foreground",
            )}
          >
            {option}
          </button>
        )
      })}
    </div>
  )
}

export function AgentForm({
  open,
  agent,
  onClose,
  onSave,
}: {
  open: boolean
  /** Null means create. */
  agent: Agent | null
  onClose: () => void
  onSave: (agent: Agent) => void
}) {
  const [draft, setDraft] = useState<Agent>(agent ?? emptyAgent())

  useEffect(() => {
    if (open) setDraft(agent ?? emptyAgent())
  }, [open, agent])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, onClose])

  if (!open) return null

  const patch = (value: Partial<Agent>) => setDraft((current) => ({ ...current, ...value }))
  const allProjects = draft.projectSlugs.length === 0

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <button type="button" aria-label="Закрыть" className="absolute inset-0 bg-background/80" onClick={onClose} />

      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="agent-form-title"
        className="relative flex max-h-dvh w-full flex-col overflow-hidden rounded-t-2xl border border-border bg-elevated shadow-2xl sm:max-h-[92vh] sm:max-w-lg sm:rounded-xl"
      >
        <header className="flex shrink-0 items-start justify-between gap-3 px-4 pt-4 pb-3 sm:px-5">
          <h2 id="agent-form-title" className="text-[0.9375rem] font-semibold">
            {agent ? `Настройки ${agent.name}` : "Новый агент"}
          </h2>
          <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label="Закрыть">
            <X />
          </Button>
        </header>

        <form
          id="agent-form"
          className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pb-4 sm:px-5"
          onSubmit={(event) => {
            event.preventDefault()
            if (!draft.name.trim()) return
            onSave({
              ...draft,
              name: draft.name.trim(),
              role: draft.role.trim() || "Без роли",
              purpose: draft.purpose.trim() || draft.role.trim(),
            })
          }}
        >
          <Field label="Имя">
            <input
              value={draft.name}
              onChange={(event) => patch({ name: event.target.value })}
              autoFocus={!agent}
              placeholder="Например: Designer"
              className={inputClass}
            />
          </Field>

          <Field label="Роль" hint="Короткая строка, которую видно в списке.">
            <input
              value={draft.role}
              onChange={(event) => patch({ role: event.target.value })}
              placeholder="Например: Проверка вёрстки"
              className={inputClass}
            />
          </Field>

          <Field label="Описание">
            <textarea
              value={draft.purpose}
              onChange={(event) => patch({ purpose: event.target.value })}
              rows={2}
              placeholder="Что этот агент делает и когда его подключать."
              className="w-full resize-none rounded-lg border border-input bg-surface px-2.5 py-2 text-[0.8125rem] leading-relaxed text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Модель">
              <select
                value={draft.model}
                onChange={(event) => patch({ model: event.target.value as AgentModel })}
                className={inputClass}
              >
                {availableModels.map((model) => (
                  <option key={model} value={model}>
                    {model}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Статус">
              <select
                value={draft.status === "disabled" ? "disabled" : "active"}
                onChange={(event) =>
                  patch({
                    status: event.target.value === "disabled" ? "disabled" : draft.current ? "working" : "idle",
                    current: event.target.value === "disabled" ? undefined : draft.current,
                  })
                }
                disabled={draft.locked}
                className={cn(inputClass, draft.locked && "opacity-60")}
              >
                <option value="active">Активен</option>
                <option value="disabled">Отключён</option>
              </select>
            </Field>
          </div>

          <Field label="Проекты">
            <div className="flex flex-col gap-2 rounded-lg bg-surface p-2.5">
              <label className="flex items-center gap-2.5 text-[0.8125rem] text-foreground">
                <input
                  type="checkbox"
                  checked={allProjects}
                  onChange={() => patch({ projectSlugs: [] })}
                  className="size-4 accent-[var(--brand)]"
                />
                Все проекты
              </label>
              <div className="flex flex-wrap gap-1.5 border-t border-border/60 pt-2">
                {projects.map((project) => {
                  const active = draft.projectSlugs.includes(project.slug)
                  return (
                    <button
                      key={project.slug}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        patch({
                          projectSlugs: active
                            ? draft.projectSlugs.filter((slug) => slug !== project.slug)
                            : [...draft.projectSlugs, project.slug],
                        })
                      }
                      className={cn(
                        "rounded-md px-2.5 py-1.5 text-[0.75rem] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
                        active
                          ? "bg-brand-muted text-brand"
                          : "bg-elevated/60 text-muted-foreground hover:bg-elevated hover:text-foreground",
                      )}
                    >
                      {project.name}
                    </button>
                  )
                })}
              </div>
            </div>
          </Field>

          <Field label="Tools">
            <Toggles
              options={availableTools}
              selected={draft.tools}
              onToggle={(tool) =>
                patch({
                  tools: draft.tools.includes(tool)
                    ? draft.tools.filter((entry) => entry !== tool)
                    : [...draft.tools, tool as AgentTool],
                })
              }
            />
          </Field>

          <Field label="Skills">
            <Toggles
              options={availableSkills}
              selected={draft.skills}
              onToggle={(skill) =>
                patch({
                  skills: draft.skills.includes(skill)
                    ? draft.skills.filter((entry) => entry !== skill)
                    : [...draft.skills, skill],
                })
              }
            />
          </Field>
        </form>

        <footer className="flex shrink-0 items-center justify-end gap-2 border-t border-border px-4 py-3 sm:px-5">
          <Button variant="ghost" size="sm" onClick={onClose}>
            Отмена
          </Button>
          <Button type="submit" form="agent-form" size="sm" disabled={!draft.name.trim()}>
            {agent ? "Сохранить" : "Создать"}
          </Button>
        </footer>
      </section>
    </div>
  )
}
