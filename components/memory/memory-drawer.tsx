"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ChevronRight, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { MemoryTypeTag, StatusLabel, memorySourceIcon } from "@/components/memory/memory-primitives"
import { memorySourceLabel, memoryTypeFilters, type MemoryItem, type MemoryType } from "@/lib/memory-data"
import { projects } from "@/lib/projects-data"
import { tasks } from "@/lib/tasks-data"
import { conversations } from "@/lib/conversations-data"
import { codexJobs } from "@/lib/codex-data"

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

function Related({ item }: { item: MemoryItem }) {
  const relatedTasks = (item.relatedTaskIds ?? []).map((id) => tasks.find((task) => task.id === id)).filter(Boolean)
  const conversation = conversations.find((entry) => entry.id === item.conversationId)
  const job = codexJobs.find((entry) => entry.id === item.codexJobId)

  if (!item.projectSlug && !relatedTasks.length && !conversation && !job) return null

  return (
    <Section title="Связано">
      <ul className="flex flex-col">
        {item.projectSlug ? <EntityLink label="Проект" value={item.projectName!} href={`/projects/${item.projectSlug}`} /> : null}
        {relatedTasks.map((task) => (
          <EntityLink key={task!.id} label="Задача" value={task!.title} href={`/tasks?task=${task!.id}`} />
        ))}
        {conversation ? <EntityLink label="Разговор" value={conversation.title} href="/chats" /> : null}
        {job ? <EntityLink label="Codex" value={job.title} href={`/codex/${job.id}`} /> : null}
      </ul>
    </Section>
  )
}

function Provenance({ item }: { item: MemoryItem }) {
  const Icon = memorySourceIcon[item.source]
  return (
    <Section title="Источник">
      <div className="flex items-start gap-2.5 rounded-xl bg-elevated/60 p-3">
        <span className="mt-px grid size-7 shrink-0 place-items-center rounded-lg bg-surface text-muted-foreground">
          <Icon className="size-3.5" aria-hidden />
        </span>
        <div className="min-w-0">
          <p className="text-[0.75rem] text-muted-foreground">{memorySourceLabel[item.source]}</p>
          {item.sourceLabel ? <p className="mt-0.5 text-[0.75rem] leading-snug break-words text-foreground">{item.sourceLabel}</p> : null}
          <p className="mt-1 text-[0.6875rem] text-subtle">{item.occurredAt}</p>
        </div>
      </div>
    </Section>
  )
}

function EditForm({
  item,
  onCancel,
  onSave,
}: {
  item: MemoryItem
  onCancel: () => void
  onSave: (patch: Partial<MemoryItem>) => void
}) {
  const [title, setTitle] = useState(item.title)
  const [content, setContent] = useState(item.content)
  const [type, setType] = useState<MemoryType>(item.type)
  const [projectSlug, setProjectSlug] = useState(item.projectSlug ?? "")

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        const project = projects.find((entry) => entry.slug === projectSlug)
        onSave({ title, content, type, projectSlug: project?.slug, projectName: project?.name })
      }}
    >
      <label className="flex flex-col gap-1.5 text-[0.6875rem] text-subtle">
        Название
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          required
          className="h-9 rounded-lg border border-input bg-elevated px-2.5 text-[0.8125rem] text-foreground"
        />
      </label>

      <label className="flex flex-col gap-1.5 text-[0.6875rem] text-subtle">
        Содержание
        <textarea
          value={content}
          onChange={(event) => setContent(event.target.value)}
          rows={5}
          className="resize-none rounded-lg border border-input bg-elevated px-2.5 py-2 text-[0.8125rem] leading-relaxed text-foreground"
        />
      </label>

      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1.5 text-[0.6875rem] text-subtle">
          Тип
          <select
            value={type}
            onChange={(event) => setType(event.target.value as MemoryType)}
            className="h-9 rounded-lg border border-input bg-elevated px-2 text-[0.8125rem] text-foreground"
          >
            {memoryTypeFilters
              .filter((option) => option.id !== "all")
              .map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5 text-[0.6875rem] text-subtle">
          Проект
          <select
            value={projectSlug}
            onChange={(event) => setProjectSlug(event.target.value)}
            className="h-9 rounded-lg border border-input bg-elevated px-2 text-[0.8125rem] text-foreground"
          >
            <option value="">Без проекта</option>
            {projects.map((project) => (
              <option key={project.slug} value={project.slug}>
                {project.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
          Отмена
        </Button>
        <Button type="submit" size="sm">
          Сохранить
        </Button>
      </div>
    </form>
  )
}

export function MemoryDrawer({
  item,
  onClose,
  onSave,
  onForget,
}: {
  item: MemoryItem | null
  onClose: () => void
  onSave: (id: string, patch: Partial<MemoryItem>) => void
  onForget: (id: string) => void
}) {
  const [editing, setEditing] = useState(false)
  const [confirmForget, setConfirmForget] = useState(false)

  useEffect(() => {
    setEditing(false)
    setConfirmForget(false)
  }, [item?.id])

  useEffect(() => {
    if (!item) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [item, onClose])

  if (!item) return null

  return (
    <>
      <button type="button" aria-label="Закрыть запись" onClick={onClose} className="fixed inset-0 z-40 bg-background/70 md:bg-background/40" />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label={item.title}
        className={cn(
          "fixed z-50 flex flex-col bg-surface",
          "inset-0 md:inset-y-0 md:right-0 md:left-auto md:w-[440px] md:border-l md:border-border",
        )}
      >
        <header className="flex shrink-0 items-start gap-3 px-4 pt-4 pb-3 md:px-5">
          <div className="min-w-0 flex-1">
            <h2 className="text-[0.9375rem] leading-snug font-semibold text-pretty text-foreground">{item.title}</h2>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <MemoryTypeTag type={item.type} />
              {item.projectSlug ? (
                <>
                  <span aria-hidden className="text-subtle/50">·</span>
                  <Link
                    href={`/projects/${item.projectSlug}`}
                    className="rounded-md text-[0.6875rem] text-subtle transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60"
                  >
                    {item.projectName}
                  </Link>
                </>
              ) : null}
              {item.status ? (
                <>
                  <span aria-hidden className="text-subtle/50">·</span>
                  <StatusLabel status={item.status} />
                </>
              ) : null}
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
          {editing ? (
            <EditForm
              item={item}
              onCancel={() => setEditing(false)}
              onSave={(patch) => {
                onSave(item.id, patch)
                setEditing(false)
              }}
            />
          ) : (
            <>
              <p className="text-[0.8125rem] leading-relaxed text-muted-foreground">{item.content}</p>

              <Provenance item={item} />

              {item.retentionReason ? (
                <Section title="Почему сохранено">
                  <p className="text-[0.75rem] leading-relaxed text-muted-foreground">{item.retentionReason}</p>
                </Section>
              ) : null}

              <Related item={item} />

              <div className="mt-auto flex items-center justify-between gap-2 border-t border-border pt-4">
                <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
                  Редактировать
                </Button>
                <button
                  type="button"
                  onClick={() => setConfirmForget(true)}
                  className="h-8 rounded-lg px-2.5 text-[0.8125rem] text-subtle transition-colors outline-none hover:bg-danger/10 hover:text-danger focus-visible:ring-2 focus-visible:ring-ring/60"
                >
                  Забыть
                </button>
              </div>
            </>
          )}
        </div>
      </aside>

      {confirmForget ? (
        <div className="fixed inset-0 z-[60] grid place-items-center p-4">
          <button type="button" aria-label="Отмена" className="absolute inset-0 bg-background/80" onClick={() => setConfirmForget(false)} />
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="forget-title"
            className="relative flex w-full max-w-sm flex-col gap-5 rounded-xl border border-border bg-elevated p-5 shadow-2xl"
          >
            <div className="flex flex-col gap-1.5">
              <h2 id="forget-title" className="text-[0.9375rem] font-semibold">
                Удалить эту запись из памяти?
              </h2>
              <p className="text-[0.8125rem] leading-relaxed text-muted-foreground">
                Это действие удалит сохранённую запись из текущего прототипа.
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={() => setConfirmForget(false)}>
                Отмена
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => {
                  setConfirmForget(false)
                  onForget(item.id)
                }}
              >
                Забыть
              </Button>
            </div>
          </section>
        </div>
      ) : null}
    </>
  )
}
