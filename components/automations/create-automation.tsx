"use client"

import { useEffect, useState } from "react"
import { ArrowRight, Sparkles, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  automationFromInterpretation,
  cadenceLabel,
  composerExamples,
  interpret,
  type Automation,
  type Interpretation,
} from "@/lib/automations-data"
import { projects } from "@/lib/projects-data"

const destinations = [
  { value: "telegram|Inbox", label: "Telegram · Inbox" },
  { value: "telegram|Auth refresh", label: "Telegram · Auth refresh" },
  { value: "telegram|LTV Experiments", label: "Telegram · LTV Experiments" },
  { value: "web|Notifications", label: "Web · Notifications" },
]

function PreviewField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <p className="text-[0.625rem] text-subtle">{label}</p>
      <div className="text-[0.8125rem] leading-snug text-foreground">{children}</div>
    </div>
  )
}

function ManualEdit({
  draft,
  onChange,
  onDone,
}: {
  draft: Interpretation
  onChange: (patch: Partial<Interpretation>) => void
  onDone: () => void
}) {
  return (
    <div className="flex flex-col gap-3.5 rounded-xl bg-elevated/60 p-3.5">
      <label className="flex flex-col gap-1.5 text-[0.6875rem] text-subtle">
        Название
        <input
          value={draft.title}
          onChange={(event) => onChange({ title: event.target.value })}
          className="h-9 rounded-lg border border-input bg-surface px-2.5 text-[0.8125rem] text-foreground"
        />
      </label>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 text-[0.6875rem] text-subtle">
          Расписание
          <input
            value={draft.scheduleRepeat}
            onChange={(event) => onChange({ scheduleRepeat: event.target.value })}
            className="h-9 rounded-lg border border-input bg-surface px-2.5 text-[0.8125rem] text-foreground"
          />
        </label>
        <label className="flex flex-col gap-1.5 text-[0.6875rem] text-subtle">
          Время
          <input
            value={draft.scheduleTime}
            onChange={(event) => onChange({ scheduleTime: event.target.value })}
            className="h-9 rounded-lg border border-input bg-surface px-2.5 text-[0.8125rem] text-foreground tabular-nums"
          />
        </label>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 text-[0.6875rem] text-subtle">
          Проект
          <select
            value={draft.projectSlug ?? ""}
            onChange={(event) => onChange({ projectSlug: event.target.value || undefined })}
            className="h-9 rounded-lg border border-input bg-surface px-2 text-[0.8125rem] text-foreground"
          >
            <option value="">Все проекты</option>
            {projects.map((project) => (
              <option key={project.slug} value={project.slug}>
                {project.name}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5 text-[0.6875rem] text-subtle">
          Куда отправлять
          <select
            value={`${draft.destination.channel}|${draft.destination.target}`}
            onChange={(event) => {
              const [channel, target] = event.target.value.split("|")
              onChange({ destination: { channel: channel as "telegram" | "web", target } })
            }}
            className="h-9 rounded-lg border border-input bg-surface px-2 text-[0.8125rem] text-foreground"
          >
            {destinations.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex justify-end">
        <Button variant="ghost" size="sm" onClick={onDone}>
          Готово
        </Button>
      </div>
    </div>
  )
}

export function CreateAutomation({
  open,
  onClose,
  onCreate,
}: {
  open: boolean
  onClose: () => void
  onCreate: (automation: Automation) => void
}) {
  const [text, setText] = useState("")
  const [draft, setDraft] = useState<Interpretation | null>(null)
  const [editing, setEditing] = useState(false)

  useEffect(() => {
    if (open) return
    setText("")
    setDraft(null)
    setEditing(false)
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, onClose])

  if (!open) return null

  const understand = (value: string) => {
    const source = value.trim()
    if (!source) return
    setText(source)
    setDraft(interpret(source))
    setEditing(false)
  }

  const patch = (value: Partial<Interpretation>) =>
    setDraft((current) => {
      if (!current) return current
      const next = { ...current, ...value }
      return {
        ...next,
        scheduleText:
          next.cadence === "once" && next.scheduleRepeat.startsWith("Через")
            ? next.scheduleRepeat
            : `${next.scheduleRepeat} · ${next.scheduleTime}`,
      }
    })

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <button type="button" aria-label="Закрыть" className="absolute inset-0 bg-background/80" onClick={onClose} />

      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-automation-title"
        className="relative flex max-h-[92vh] w-full flex-col gap-4 overflow-y-auto rounded-t-2xl border border-border bg-elevated p-4 shadow-2xl sm:max-w-lg sm:rounded-xl sm:p-5"
      >
        <div className="flex items-start justify-between gap-3">
          <h2 id="create-automation-title" className="text-[0.9375rem] font-semibold">
            Новая автоматизация
          </h2>
          <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label="Закрыть">
            <X />
          </Button>
        </div>

        <form
          className="flex flex-col gap-3"
          onSubmit={(event) => {
            event.preventDefault()
            understand(text)
          }}
        >
          <label className="flex flex-col gap-1.5 text-[0.75rem] text-muted-foreground">
            Что должно происходить?
            <textarea
              value={text}
              onChange={(event) => setText(event.target.value)}
              onKeyDown={(event) => {
                if (event.key !== "Enter" || event.shiftKey) return
                if (event.nativeEvent.isComposing || event.keyCode === 229) return
                event.preventDefault()
                understand(text)
              }}
              rows={3}
              autoFocus
              placeholder="Например: каждый понедельник утром показывай мне зависшие задачи"
              className="resize-none rounded-lg border border-input bg-surface px-3 py-2.5 text-[0.8125rem] leading-relaxed text-foreground placeholder:text-subtle"
            />
          </label>

          {!draft ? (
            <div className="flex flex-col gap-1.5">
              <p className="text-[0.6875rem] text-subtle">Примеры</p>
              <ul className="flex flex-col gap-1">
                {composerExamples.map((example) => (
                  <li key={example}>
                    <button
                      type="button"
                      onClick={() => understand(example)}
                      className="w-full rounded-lg px-2 py-2 text-left text-[0.75rem] leading-snug text-muted-foreground transition-colors outline-none hover:bg-surface hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60"
                    >
                      {example}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {!draft ? (
            <div className="flex justify-end">
              <Button type="submit" size="sm" disabled={!text.trim()}>
                <Sparkles />
                Разобрать
              </Button>
            </div>
          ) : null}
        </form>

        {draft ? (
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-3.5 rounded-xl bg-surface p-3.5">
              <div className="flex items-center gap-2">
                <Sparkles className="size-3.5 text-brand" aria-hidden />
                <p className="text-[0.75rem] text-brand">Hermes понял</p>
                <span className="ml-auto text-[0.6875rem] text-subtle">{cadenceLabel[draft.cadence]}</span>
              </div>

              <PreviewField label="Действие">
                <p className="font-medium">{draft.title}</p>
                <p className="mt-0.5 text-[0.75rem] text-muted-foreground">{draft.action}</p>
              </PreviewField>

              {draft.behavior?.length ? (
                <PreviewField label="Hermes">
                  <ul className="flex flex-col gap-0.5">
                    {draft.behavior.map((line) => (
                      <li key={line} className="flex items-baseline gap-2 text-[0.75rem] text-muted-foreground">
                        <span aria-hidden className="text-subtle">•</span>
                        {line}
                      </li>
                    ))}
                  </ul>
                </PreviewField>
              ) : null}

              <div className="grid gap-3.5 sm:grid-cols-2">
                <PreviewField label="Расписание">
                  <span className="tabular-nums">{draft.scheduleText}</span>
                </PreviewField>
                <PreviewField label="Доставка">
                  {draft.destination.channel === "telegram" ? "Telegram" : "Web"} · {draft.destination.target}
                </PreviewField>
                <PreviewField label="Проект">
                  {projects.find((project) => project.slug === draft.projectSlug)?.name ?? "Все проекты"}
                </PreviewField>
                <PreviewField label="Тип">
                  {draft.kind === "agent" ? "Работа Hermes" : "Напоминание"}
                </PreviewField>
              </div>
            </div>

            {editing ? <ManualEdit draft={draft} onChange={patch} onDone={() => setEditing(false)} /> : null}

            <div className="flex items-center justify-between gap-2">
              <Button variant="ghost" size="sm" onClick={() => setEditing((current) => !current)}>
                {editing ? "Скрыть поля" : "Изменить"}
              </Button>
              <Button size="sm" onClick={() => onCreate(automationFromInterpretation(draft))}>
                Создать
                <ArrowRight />
              </Button>
            </div>
          </div>
        ) : null}
      </section>
    </div>
  )
}
