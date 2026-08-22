"use client"

import { useEffect, useState } from "react"
import { X } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { Agent } from "@/lib/agents-data"
import { projects } from "@/lib/projects-data"

export function GiveTask({
  agent,
  onClose,
  onSubmit,
}: {
  agent: Agent | null
  onClose: () => void
  onSubmit: (input: { title: string; projectSlug?: string }) => void
}) {
  const scoped = agent?.projectSlugs.length ? projects.filter((p) => agent.projectSlugs.includes(p.slug)) : projects
  const [title, setTitle] = useState("")
  const [projectSlug, setProjectSlug] = useState<string>(scoped[0]?.slug ?? "")

  useEffect(() => {
    if (!agent) return
    setTitle("")
    setProjectSlug(agent.projectSlugs.length ? agent.projectSlugs[0] : projects[0].slug)
  }, [agent])

  useEffect(() => {
    if (!agent) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [agent, onClose])

  if (!agent) return null

  const submit = () => {
    if (!title.trim()) return
    onSubmit({ title: title.trim(), projectSlug: projectSlug || undefined })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <button type="button" aria-label="Закрыть" className="absolute inset-0 bg-background/80" onClick={onClose} />

      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="give-task-title"
        className="relative flex w-full flex-col gap-4 rounded-t-2xl border border-border bg-elevated p-4 shadow-2xl sm:max-w-md sm:rounded-xl sm:p-5"
      >
        <div className="flex items-start justify-between gap-3">
          <h2 id="give-task-title" className="text-[0.9375rem] font-semibold">
            Задача для {agent.name}
          </h2>
          <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label="Закрыть">
            <X />
          </Button>
        </div>

        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault()
            submit()
          }}
        >
          <label className="flex flex-col gap-1.5 text-[0.6875rem] text-subtle">
            Что нужно сделать?
            <textarea
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              onKeyDown={(event) => {
                if (event.key !== "Enter" || event.shiftKey) return
                if (event.nativeEvent.isComposing || event.keyCode === 229) return
                event.preventDefault()
                submit()
              }}
              rows={3}
              autoFocus
              placeholder="Например: проверить auth refresh перед релизом"
              className="resize-none rounded-lg border border-input bg-surface px-3 py-2.5 text-[0.8125rem] leading-relaxed text-foreground outline-none placeholder:text-subtle focus-visible:ring-2 focus-visible:ring-ring/60"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-[0.6875rem] text-subtle">
            Проект
            <select
              value={projectSlug}
              onChange={(event) => setProjectSlug(event.target.value)}
              className="h-9 rounded-lg border border-input bg-surface px-2.5 text-[0.8125rem] text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
            >
              {scoped.map((project) => (
                <option key={project.slug} value={project.slug}>
                  {project.name}
                </option>
              ))}
            </select>
          </label>

          <div className="flex items-center justify-end gap-2">
            <Button variant="ghost" size="sm" type="button" onClick={onClose}>
              Отмена
            </Button>
            <Button size="sm" type="submit" disabled={!title.trim()}>
              Передать
            </Button>
          </div>
        </form>
      </section>
    </div>
  )
}
