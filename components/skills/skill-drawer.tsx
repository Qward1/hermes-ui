"use client"

import { useEffect } from "react"
import Link from "next/link"
import { X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Chip, SourceTag, StateTag } from "@/components/skills/skills-primitives"
import {
  agentNameById,
  projectNameBySlug,
  scopeLabel,
  skillSourceLabel,
  type Skill,
} from "@/lib/skills-data"

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-[0.8125rem] font-medium text-foreground">{title}</h3>
      {children}
    </section>
  )
}

export function SkillDrawer({
  skill,
  onClose,
  onRun,
  onEdit,
  onToggle,
  onDelete,
}: {
  skill: Skill | null
  onClose: () => void
  onRun: () => void
  onEdit: () => void
  onToggle: () => void
  onDelete: () => void
}) {
  useEffect(() => {
    if (!skill) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [skill, onClose])

  if (!skill) return null

  // Built-in skills are part of the platform, so they are not casually deletable.
  const deletable = skill.source !== "builtin"

  return (
    <>
      <button
        type="button"
        aria-label="Закрыть навык"
        onClick={onClose}
        className="fixed inset-0 z-40 bg-background/70 md:bg-background/40"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`Навык: ${skill.name}`}
        className="fixed inset-0 z-50 flex flex-col bg-surface md:inset-y-0 md:right-0 md:left-auto md:w-[460px] md:border-l md:border-border"
      >
        <header className="flex shrink-0 items-start gap-3 px-4 pt-4 pb-3 md:px-5">
          <div className="min-w-0 flex-1">
            <p className="text-[0.6875rem] text-subtle">{skillSourceLabel[skill.source]}</p>
            <h2 className="mt-0.5 text-[0.9375rem] leading-snug font-semibold text-pretty text-foreground">
              {skill.name}
            </h2>
            <p className="mt-1 text-[0.75rem] leading-relaxed text-muted-foreground">{skill.description}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <StateTag enabled={skill.enabled} />
              <SourceTag source={skill.source} />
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

        <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-4 pt-2 pb-6 md:px-5">
          <Block title="Когда использовать">
            <p className="text-[0.8125rem] leading-relaxed text-muted-foreground">{skill.whenToUse}</p>
          </Block>

          {skill.instructions ? (
            <Block title="Инструкции навыка">
              <p className="rounded-lg bg-elevated/60 px-3 py-2.5 text-[0.75rem] leading-relaxed whitespace-pre-line text-muted-foreground">
                {skill.instructions}
              </p>
            </Block>
          ) : null}

          <Block title="Используют агенты">
            {skill.agentIds.length ? (
              <div className="flex flex-wrap gap-1.5">
                {skill.agentIds.map((id) => (
                  <Link
                    key={id}
                    href={`/agents/${id}`}
                    className="inline-flex items-center rounded-md bg-brand-muted px-2 py-1 text-[0.6875rem] text-brand transition-colors outline-none hover:bg-brand-muted/80 focus-visible:ring-2 focus-visible:ring-ring/60"
                  >
                    {agentNameById(id)}
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-[0.75rem] text-subtle">Пока никто не использует.</p>
            )}
          </Block>

          <Block title="Tools">
            {skill.tools.length ? (
              <div className="flex flex-wrap gap-1.5">
                {skill.tools.map((tool) => (
                  <Chip key={tool} muted>
                    {tool}
                  </Chip>
                ))}
              </div>
            ) : (
              <p className="text-[0.75rem] text-subtle">Инструменты не назначены.</p>
            )}
          </Block>

          <Block title="Проекты">
            <p className="text-[0.8125rem] text-muted-foreground">{scopeLabel(skill.projectSlugs)}</p>
          </Block>

          <Block title="Последнее использование">
            {skill.usage.length ? (
              <ul className="flex flex-col divide-y divide-border/60">
                {skill.usage.slice(0, 5).map((entry) => {
                  const project = projectNameBySlug(entry.projectSlug)
                  return (
                    <li key={entry.id} className="flex flex-col gap-0.5 py-2">
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="text-[0.75rem] font-medium text-foreground">{entry.by}</span>
                        <span className="shrink-0 text-[0.6875rem] text-subtle tabular-nums">{entry.at}</span>
                      </div>
                      <p className="text-[0.75rem] leading-snug text-muted-foreground">{entry.text}</p>
                      {project ? (
                        <Link
                          href={`/projects/${entry.projectSlug}`}
                          className="w-fit text-[0.6875rem] text-subtle underline-offset-4 transition-colors hover:text-foreground hover:underline"
                        >
                          {project}
                        </Link>
                      ) : null}
                    </li>
                  )
                })}
              </ul>
            ) : (
              <p className="text-[0.75rem] text-subtle">Навык ещё не запускался.</p>
            )}
          </Block>

          {skill.files?.length ? (
            <Block title="Файлы навыка">
              <ul className="flex flex-col gap-1">
                {skill.files.map((file) => (
                  <li key={file.name} className="flex items-baseline gap-2 text-[0.6875rem] text-subtle">
                    <span className="font-mono">{file.name}</span>
                    {file.note ? <span className="min-w-0 truncate">— {file.note}</span> : null}
                  </li>
                ))}
              </ul>
            </Block>
          ) : null}
        </div>

        <footer className="flex shrink-0 flex-col gap-2 border-t border-border px-4 py-3 md:px-5">
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" className="min-w-24 flex-1 sm:flex-none" onClick={onRun} disabled={!skill.enabled}>
              Запустить
            </Button>
            <Button variant="outline" size="sm" className="min-w-28 flex-1 sm:flex-none" onClick={onEdit}>
              Редактировать
            </Button>
            <Button variant="ghost" size="sm" className="min-w-24 flex-1 sm:flex-none" onClick={onToggle}>
              {skill.enabled ? "Отключить" : "Включить"}
            </Button>
          </div>

          {deletable ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={onDelete}
              className="self-start text-danger hover:bg-danger/10 hover:text-danger"
            >
              Удалить
            </Button>
          ) : (
            <p className="text-[0.6875rem] leading-relaxed text-subtle">
              Встроенный навык — его нельзя удалить, только отключить.
            </p>
          )}
        </footer>
      </aside>
    </>
  )
}
