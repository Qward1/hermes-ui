"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { AlertTriangle, Check, ChevronRight, Pause, Play, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { KindTag, StatusTag } from "@/components/automations/automation-primitives"
import {
  cadenceLabel,
  conversationTitle,
  destinationLabel,
  executionStatusLabel,
  projectName,
  type Automation,
  type AutomationExecution,
} from "@/lib/automations-data"
import { services } from "@/data/services"

const projects = services.projects.list()
const tasks = services.tasks.list()

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-[0.8125rem] font-medium text-foreground">{title}</h3>
      {children}
    </section>
  )
}

function EntityLink({ label, value, href }: { label: string; value: string; href: string }) {
  return (
    <li>
      <Link
        href={href}
        className="group flex items-center justify-between gap-3 rounded-lg px-2 py-2.5 transition-colors outline-none hover:bg-elevated/60 focus-visible:ring-2 focus-visible:ring-ring/60"
      >
        <span className="min-w-0">
          <span className="block text-[0.625rem] text-subtle">{label}</span>
          <span className="mt-0.5 block truncate text-[0.75rem] text-muted-foreground group-hover:text-foreground">{value}</span>
        </span>
        <ChevronRight className="size-3.5 shrink-0 text-subtle" />
      </Link>
    </li>
  )
}

function ExecutionRow({ execution }: { execution: AutomationExecution }) {
  const [open, setOpen] = useState(false)
  const expandable = Boolean(execution.summary?.length)
  const Icon = execution.status === "ok" ? Check : AlertTriangle

  const body = (
    <>
      <div className="flex items-center gap-2">
        <span className="text-[0.75rem] text-muted-foreground tabular-nums">{execution.startedAt}</span>
        <span
          className={cn(
            "ml-auto inline-flex shrink-0 items-center gap-1 text-[0.6875rem]",
            execution.status === "ok" ? "text-success" : execution.status === "partial" ? "text-brand" : "text-danger",
          )}
        >
          <Icon className="size-3" aria-hidden />
          {executionStatusLabel[execution.status]}
        </span>
      </div>
      {execution.delivered ? <p className="mt-0.5 text-[0.6875rem] text-subtle">Доставлено в Telegram</p> : null}
      {execution.note ? <p className="mt-0.5 text-[0.6875rem] leading-snug text-subtle">{execution.note}</p> : null}
    </>
  )

  if (!expandable) {
    return <li className="px-2 py-2.5">{body}</li>
  }

  return (
    <li>
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        className="w-full rounded-lg px-2 py-2.5 text-left transition-colors outline-none hover:bg-elevated/60 focus-visible:ring-2 focus-visible:ring-ring/60"
      >
        {body}
        {open ? (
          <div className="mt-2 flex flex-col gap-1 rounded-lg bg-elevated/60 p-2.5">
            <p className="text-[0.625rem] text-subtle">Результат</p>
            {execution.summary!.map((line) => (
              <p key={line} className="text-[0.75rem] leading-snug text-muted-foreground">
                {line}
              </p>
            ))}
          </div>
        ) : null}
      </button>
    </li>
  )
}

export function AutomationDrawer({
  automation,
  onClose,
  onToggle,
  onDelete,
}: {
  automation: Automation | null
  onClose: () => void
  onToggle: (id: string) => void
  onDelete: (id: string) => void
}) {
  const [confirmDelete, setConfirmDelete] = useState(false)

  useEffect(() => {
    setConfirmDelete(false)
  }, [automation?.id])

  useEffect(() => {
    if (!automation) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [automation, onClose])

  if (!automation) return null

  const project = projects.find((entry) => entry.slug === automation.projectSlug)
  const conversation = conversationTitle(automation.conversationId)
  const relatedTasks = (automation.relatedTaskIds ?? []).map((id) => tasks.find((task) => task.id === id)).filter(Boolean)
  const hasRelated = Boolean(project || conversation || relatedTasks.length)

  return (
    <>
      <button
        type="button"
        aria-label="Закрыть автоматизацию"
        onClick={onClose}
        className="fixed inset-0 z-40 bg-background/70 md:bg-background/40"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label={automation.title}
        className={cn(
          "fixed z-50 flex flex-col bg-surface",
          "inset-0 md:inset-y-0 md:right-0 md:left-auto md:w-[460px] md:border-l md:border-border",
        )}
      >
        <header className="flex shrink-0 items-start gap-3 px-4 pt-4 pb-3 md:px-5">
          <div className="min-w-0 flex-1">
            <h2 className="text-[0.9375rem] leading-snug font-semibold text-pretty text-foreground">{automation.title}</h2>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <StatusTag status={automation.status} />
              <span aria-hidden className="text-subtle/50">·</span>
              <KindTag automation={automation} />
              <span aria-hidden className="text-subtle/50">·</span>
              <span className="text-[0.6875rem] text-subtle">{cadenceLabel[automation.cadence]}</span>
            </div>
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

        <div className="flex min-h-0 flex-1 flex-col gap-7 overflow-y-auto px-4 pt-2 pb-8 md:px-5">
          <Section title={automation.kind === "agent" ? "Что сделает Hermes" : "Напоминание"}>
            {automation.behavior?.length ? (
              <div className="flex flex-col gap-2">
                {automation.behavior.map((line) => (
                  <p key={line} className="text-[0.8125rem] leading-relaxed text-muted-foreground">
                    {line}
                  </p>
                ))}
              </div>
            ) : (
              <p className="text-[0.8125rem] leading-relaxed text-muted-foreground">{automation.description}</p>
            )}
          </Section>

          <Section title="Когда">
            <div className="flex flex-col gap-1 rounded-xl bg-elevated/60 p-3">
              <p className="text-[0.8125rem] text-foreground">{automation.scheduleRepeat}</p>
              <p className="text-[0.8125rem] text-muted-foreground tabular-nums">{automation.scheduleTime}</p>
              {automation.nextRunText && automation.status !== "completed" ? (
                <p className="mt-1.5 text-[0.75rem] text-subtle">
                  Следующий запуск: <span className="text-muted-foreground">{automation.nextRunText}</span>
                </p>
              ) : null}
              {automation.status === "paused" ? (
                <p className="mt-1.5 text-[0.75rem] text-subtle">Запуски приостановлены</p>
              ) : null}
              {automation.timezone ? <p className="mt-1 text-[0.625rem] text-subtle/80">{automation.timezone}</p> : null}
            </div>
          </Section>

          <Section title="Куда">
            <div className="flex flex-col gap-0.5 rounded-xl bg-elevated/60 p-3">
              <p className="text-[0.8125rem] text-foreground">
                {automation.destination.channel === "telegram" ? "Telegram" : "Web"}
              </p>
              <p className="text-[0.75rem] text-muted-foreground">{automation.destination.target}</p>
            </div>
          </Section>

          {automation.uses?.length ? (
            <Section title="Использует">
              <ul className="flex flex-col gap-1">
                {automation.uses.map((entry) => (
                  <li key={entry} className="flex items-baseline gap-2 text-[0.75rem] leading-relaxed text-muted-foreground">
                    <span aria-hidden className="text-subtle">•</span>
                    {entry}
                  </li>
                ))}
              </ul>
            </Section>
          ) : null}

          {hasRelated ? (
            <Section title="Связано">
              <ul className="flex flex-col">
                {project ? <EntityLink label="Проект" value={project.name} href={`/projects/${project.slug}`} /> : null}
                {relatedTasks.map((task) => (
                  <EntityLink key={task!.id} label="Задача" value={task!.title} href={`/tasks?task=${task!.id}`} />
                ))}
                {conversation ? <EntityLink label="Разговор" value={conversation} href="/chats" /> : null}
              </ul>
            </Section>
          ) : null}

          {automation.executions.length ? (
            <Section title="Последние запуски">
              <ul className="flex flex-col divide-y divide-border/60">
                {automation.executions.map((execution) => (
                  <ExecutionRow key={execution.id} execution={execution} />
                ))}
              </ul>
            </Section>
          ) : (
            <Section title="Последние запуски">
              <p className="text-[0.75rem] text-subtle">Пока не запускалось.</p>
            </Section>
          )}

          <div className="mt-auto flex items-center justify-between gap-2 border-t border-border pt-4">
            {automation.status === "completed" ? (
              <p className="text-[0.75rem] text-subtle">Напоминание выполнено</p>
            ) : (
              <Button variant="outline" size="sm" onClick={() => onToggle(automation.id)}>
                {automation.status === "active" ? <Pause /> : <Play />}
                {automation.status === "active" ? "Поставить на паузу" : "Возобновить"}
              </Button>
            )}
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="h-8 rounded-lg px-2.5 text-[0.8125rem] text-subtle transition-colors outline-none hover:bg-danger/10 hover:text-danger focus-visible:ring-2 focus-visible:ring-ring/60"
            >
              Удалить
            </button>
          </div>
        </div>
      </aside>

      {confirmDelete ? (
        <div className="fixed inset-0 z-[60] grid place-items-center p-4">
          <button
            type="button"
            aria-label="Отмена"
            className="absolute inset-0 bg-background/80"
            onClick={() => setConfirmDelete(false)}
          />
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-automation-title"
            className="relative flex w-full max-w-sm flex-col gap-5 rounded-xl border border-border bg-elevated p-5 shadow-2xl"
          >
            <div className="flex flex-col gap-1.5">
              <h2 id="delete-automation-title" className="text-[0.9375rem] font-semibold">
                Удалить автоматизацию?
              </h2>
              <p className="text-[0.8125rem] leading-relaxed text-muted-foreground">Она больше не будет запускаться.</p>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={() => setConfirmDelete(false)}>
                Отмена
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => {
                  setConfirmDelete(false)
                  onDelete(automation.id)
                }}
              >
                Удалить
              </Button>
            </div>
          </section>
        </div>
      ) : null}
    </>
  )
}
