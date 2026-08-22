"use client"

import { useEffect } from "react"
import Link from "next/link"
import { X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { StepList } from "@/components/skills/skills-primitives"
import {
  agentNameById,
  chainLabel,
  scopeLabel,
  skillNameById,
  stepsLabel,
  workflowOutcomeLabel,
  type Skill,
  type Workflow,
} from "@/lib/skills-data"

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-[0.8125rem] font-medium text-foreground">{title}</h3>
      {children}
    </section>
  )
}

export function WorkflowDrawer({
  workflow,
  skills,
  onClose,
  onRun,
  onEdit,
  onDelete,
}: {
  workflow: Workflow | null
  skills: Skill[]
  onClose: () => void
  onRun: () => void
  onEdit: () => void
  onDelete: () => void
}) {
  useEffect(() => {
    if (!workflow) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [workflow, onClose])

  if (!workflow) return null

  // Skills referenced by steps, deduped — the workflow's real dependencies.
  const relatedSkillIds = Array.from(
    new Set(workflow.steps.map((step) => step.skillId).filter((id): id is string => Boolean(id))),
  )

  const agentNames = Array.from(new Set(workflow.steps.map((step) => agentNameById(step.agentId))))

  return (
    <>
      <button
        type="button"
        aria-label="Закрыть workflow"
        onClick={onClose}
        className="fixed inset-0 z-40 bg-background/70 md:bg-background/40"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`Workflow: ${workflow.name}`}
        className="fixed inset-0 z-50 flex flex-col bg-surface md:inset-y-0 md:right-0 md:left-auto md:w-[460px] md:border-l md:border-border"
      >
        <header className="flex shrink-0 items-start gap-3 px-4 pt-4 pb-3 md:px-5">
          <div className="min-w-0 flex-1">
            <p className="text-[0.6875rem] text-subtle">Workflow</p>
            <h2 className="mt-0.5 text-[0.9375rem] leading-snug font-semibold text-pretty text-foreground">
              {workflow.name}
            </h2>
            <p className="mt-1 text-[0.75rem] leading-relaxed text-muted-foreground">{workflow.description}</p>
            <p className="mt-2 text-[0.6875rem] text-subtle">
              {stepsLabel(workflow.steps.length)}
              {agentNames.length ? ` · ${agentNames.join(" · ")}` : ""}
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

        <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-4 pt-2 pb-6 md:px-5">
          <Block title="Шаги">
            {workflow.steps.length ? (
              <StepList steps={workflow.steps} skillName={(id) => skillNameById(id, skills)} />
            ) : (
              <p className="text-[0.75rem] text-subtle">Шаги пока не добавлены.</p>
            )}
          </Block>

          <Block title="Агенты">
            <div className="flex flex-wrap gap-1.5">
              {Array.from(new Set(workflow.steps.map((step) => step.agentId))).map((id) => (
                <Link
                  key={id}
                  href={`/agents/${id}`}
                  className="inline-flex items-center rounded-md bg-brand-muted px-2 py-1 text-[0.6875rem] text-brand transition-colors outline-none hover:bg-brand-muted/80 focus-visible:ring-2 focus-visible:ring-ring/60"
                >
                  {agentNameById(id)}
                </Link>
              ))}
            </div>
            <p className="text-[0.6875rem] text-subtle">{chainLabel(workflow.steps)}</p>
          </Block>

          {relatedSkillIds.length ? (
            <Block title="Связанные навыки">
              <div className="flex flex-wrap gap-1.5">
                {relatedSkillIds.map((id) => (
                  <span
                    key={id}
                    className="inline-flex items-center rounded-md bg-elevated/60 px-2 py-1 text-[0.6875rem] text-muted-foreground"
                  >
                    {skillNameById(id, skills)}
                  </span>
                ))}
              </div>
            </Block>
          ) : null}

          <Block title="Проекты">
            {workflow.projectSlugs.length ? (
              <div className="flex flex-wrap gap-1.5">
                {workflow.projectSlugs.map((slug) => (
                  <Link
                    key={slug}
                    href={`/projects/${slug}`}
                    className="inline-flex items-center rounded-md bg-elevated/60 px-2 py-1 text-[0.6875rem] text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60"
                  >
                    {scopeLabel([slug])}
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-[0.8125rem] text-muted-foreground">Все проекты</p>
            )}
          </Block>

          <Block title="Последние запуски">
            {workflow.runs.length ? (
              <ul className="flex flex-col divide-y divide-border/60">
                {workflow.runs.slice(0, 5).map((run) => (
                  <li key={run.id} className="flex items-baseline justify-between gap-3 py-2">
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <span
                        className={cn(
                          "text-[0.75rem] font-medium",
                          run.outcome === "done"
                            ? "text-success"
                            : run.outcome === "failed"
                              ? "text-danger"
                              : "text-muted-foreground",
                        )}
                      >
                        {workflowOutcomeLabel[run.outcome]}
                      </span>
                      {run.note ? (
                        <span className="text-[0.6875rem] leading-snug text-subtle">{run.note}</span>
                      ) : null}
                    </div>
                    <span className="shrink-0 text-[0.6875rem] text-subtle tabular-nums">{run.at}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[0.75rem] text-subtle">Workflow ещё не запускался.</p>
            )}
          </Block>
        </div>

        <footer className="flex shrink-0 flex-col gap-2 border-t border-border px-4 py-3 md:px-5">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              onClick={onRun}
              disabled={workflow.steps.length === 0}
              className="min-w-24 flex-1 sm:flex-none"
            >
              Запустить
            </Button>
            <Button variant="outline" size="sm" onClick={onEdit} className="min-w-28 flex-1 sm:flex-none">
              Редактировать
            </Button>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onDelete}
            className="self-start text-danger hover:bg-danger/10 hover:text-danger"
          >
            Удалить
          </Button>
        </footer>
      </aside>
    </>
  )
}
