"use client"

import { useEffect, useState } from "react"
import { X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { SelectField } from "@/components/ui/select"
import { cn } from "@/lib/utils"
import { agents, availableTools, type AgentTool } from "@/lib/agents-data"
import { projects } from "@/lib/projects-data"
import { emptySkill, type Skill } from "@/lib/skills-data"

function Field({
  label,
  hint,
  children,
}: {
  label: string
  hint?: string
  children: React.ReactNode
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[0.75rem] font-medium text-foreground">{label}</span>
      {hint ? <span className="text-[0.6875rem] leading-relaxed text-subtle">{hint}</span> : null}
      {children}
    </label>
  )
}

const inputClass =
  "h-9 w-full rounded-lg border border-input bg-surface px-2.5 text-[0.8125rem] text-foreground transition-colors outline-none placeholder:text-subtle focus-visible:ring-2 focus-visible:ring-ring/60"

const textareaClass =
  "w-full resize-none rounded-lg border border-input bg-surface px-2.5 py-2 text-[0.8125rem] leading-relaxed text-foreground transition-colors outline-none placeholder:text-subtle focus-visible:ring-2 focus-visible:ring-ring/60"

/** Multi-select chip row — used for agents, tools and project scope. */
function ToggleChips({
  items,
  selected,
  onToggle,
  emptyHint,
}: {
  items: { id: string; label: string }[]
  selected: string[]
  onToggle: (id: string) => void
  emptyHint?: string
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((item) => {
        const active = selected.includes(item.id)
        return (
          <button
            key={item.id}
            type="button"
            aria-pressed={active}
            onClick={() => onToggle(item.id)}
            className={cn(
              "inline-flex h-8 items-center rounded-lg px-2.5 text-[0.75rem] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
              active
                ? "bg-brand-muted text-brand"
                : "bg-elevated text-muted-foreground hover:bg-accent hover:text-foreground",
            )}
          >
            {item.label}
          </button>
        )
      })}
      {items.length === 0 && emptyHint ? <p className="text-[0.75rem] text-subtle">{emptyHint}</p> : null}
    </div>
  )
}

export function SkillEditor({
  open,
  skill,
  onClose,
  onSave,
}: {
  open: boolean
  /** Existing skill to edit, or null to create a new one. */
  skill: Skill | null
  onClose: () => void
  onSave: (skill: Skill) => void
}) {
  const [draft, setDraft] = useState<Skill>(() => skill ?? emptySkill())

  useEffect(() => {
    if (open) setDraft(skill ?? emptySkill())
  }, [open, skill])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, onClose])

  if (!open) return null

  const editing = Boolean(skill)
  const valid = draft.name.trim().length > 0 && draft.description.trim().length > 0

  const patch = (next: Partial<Skill>) => setDraft((current) => ({ ...current, ...next }))

  const toggleIn = (list: string[], id: string) =>
    list.includes(id) ? list.filter((entry) => entry !== id) : [...list, id]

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
        aria-label={editing ? "Редактировать навык" : "Новый навык"}
        className="fixed inset-0 z-50 flex flex-col bg-surface md:inset-y-0 md:right-0 md:left-auto md:w-[460px] md:border-l md:border-border"
      >
        <header className="flex shrink-0 items-start gap-3 px-4 pt-4 pb-3 md:px-5">
          <div className="min-w-0 flex-1">
            <h2 className="text-[0.9375rem] font-semibold text-foreground">
              {editing ? "Редактировать навык" : "Новый навык"}
            </h2>
            <p className="mt-1 text-[0.75rem] leading-relaxed text-muted-foreground">
              Навык — это переиспользуемая инструкция и набор инструментов.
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
          <Field label="Название">
            <input
              value={draft.name}
              onChange={(event) => patch({ name: event.target.value })}
              placeholder="Например, Docker → Harbor"
              className={inputClass}
            />
          </Field>

          <Field label="Описание">
            <input
              value={draft.description}
              onChange={(event) => patch({ description: event.target.value })}
              placeholder="Одна строка о том, что делает навык"
              className={inputClass}
            />
          </Field>

          <Field label="Когда использовать">
            <textarea
              value={draft.whenToUse}
              onChange={(event) => patch({ whenToUse: event.target.value })}
              rows={3}
              placeholder="В какой ситуации этот навык уместен"
              className={textareaClass}
            />
          </Field>

          <Field
            label="Инструкции навыка"
            hint="Обычный текст — как если бы вы объясняли задачу человеку."
          >
            <textarea
              value={draft.instructions}
              onChange={(event) => patch({ instructions: event.target.value })}
              rows={6}
              placeholder="Что именно делать по шагам, что сохранять и чего не делать"
              className={textareaClass}
            />
          </Field>

          <div className="flex flex-col gap-1.5">
            <span className="text-[0.75rem] font-medium text-foreground">Агенты</span>
            <ToggleChips
              items={agents.map((agent) => ({ id: agent.id, label: agent.name }))}
              selected={draft.agentIds}
              onToggle={(id) => patch({ agentIds: toggleIn(draft.agentIds, id) })}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-[0.75rem] font-medium text-foreground">Tools</span>
            <ToggleChips
              items={availableTools.map((tool) => ({ id: tool, label: tool }))}
              selected={draft.tools}
              onToggle={(id) => patch({ tools: toggleIn(draft.tools, id) as AgentTool[] })}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-[0.75rem] font-medium text-foreground">Проекты</span>
            <p className="text-[0.6875rem] leading-relaxed text-subtle">
              Если ничего не выбрано — навык доступен во всех проектах.
            </p>
            <ToggleChips
              items={projects.map((project) => ({ id: project.slug, label: project.name }))}
              selected={draft.projectSlugs}
              onToggle={(id) => patch({ projectSlugs: toggleIn(draft.projectSlugs, id) })}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-[0.75rem] font-medium text-foreground">Статус</span>
            <SelectField
              aria-label="Статус"
              value={draft.enabled ? "on" : "off"}
              onValueChange={(value) => patch({ enabled: value === "on" })}
              options={[
                { value: "on", label: "Активен" },
                { value: "off", label: "Отключён" },
              ]}
            />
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
