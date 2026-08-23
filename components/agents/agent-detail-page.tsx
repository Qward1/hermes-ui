"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowLeft, Power } from "lucide-react"
import { Button } from "@/components/ui/button"
import { PageContainer } from "@/components/ui/section"
import { cn } from "@/lib/utils"
import { AgentStatusTag, Chip } from "@/components/agents/agent-primitives"
import { AgentForm } from "@/components/agents/agent-form"
import { GiveTask } from "@/components/agents/give-task"
import { useAgents } from "@/components/agents/agents-store"
import { ModelControls } from "@/components/models/model-controls"
import { useModels } from "@/components/models/models-store"
import { preferenceLabel } from "@/lib/models-data"
import { useSkills } from "@/components/skills/skills-store"
import { outcomeLabel, projectNameBySlug, projectScopeLabel, type Agent } from "@/lib/agents-data"

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2.5">
      <h2 className="text-[0.8125rem] font-medium text-foreground">{title}</h2>
      {children}
    </section>
  )
}

function MetaRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 py-2.5">
      <span className="text-[0.6875rem] text-subtle">{label}</span>
      <span className="text-[0.8125rem] text-foreground">{children}</span>
    </div>
  )
}

function CurrentWork({ agent, onStop }: { agent: Agent; onStop: () => void }) {
  if (!agent.current) {
    return (
      <p className="text-[0.8125rem] text-muted-foreground">
        {agent.status === "disabled" ? "Агент отключён." : "Нет активной задачи."}
      </p>
    )
  }

  const project = projectNameBySlug(agent.current.projectSlug)

  return (
    <div className="flex flex-col gap-2.5 rounded-xl bg-elevated/60 p-3.5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[0.8125rem] leading-snug font-medium text-pretty text-foreground">{agent.current.title}</p>
        <span className="shrink-0 text-[0.6875rem] text-subtle tabular-nums">{agent.current.elapsed}</span>
      </div>

      {project ? (
        <Link
          href={`/projects/${agent.current.projectSlug}`}
          className="w-fit text-[0.75rem] text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
        >
          {project}
        </Link>
      ) : null}

      <div className="flex flex-col gap-0.5 border-t border-border/60 pt-2.5">
        <span className="text-[0.6875rem] text-subtle">Последнее</span>
        <span className="text-[0.75rem] leading-snug text-muted-foreground">{agent.current.lastStep}</span>
      </div>

      <div className="flex justify-end">
        <Button variant="ghost" size="sm" onClick={onStop}>
          Остановить
        </Button>
      </div>
    </div>
  )
}

export function AgentDetailPage({ agentId }: { agentId: string }) {
  const { agents, save, toggleEnabled, assign, stop } = useAgents()
  const { getPreference, setPreference } = useModels()
  const { skills } = useSkills()
  const [editOpen, setEditOpen] = useState(false)
  const [taskOpen, setTaskOpen] = useState(false)

  const agent = agents.find((entry) => entry.id === agentId)
  const agentSkills = skills.filter((skill) => skill.agentIds.includes(agentId))

  if (!agent) {
    return (
      <PageContainer width="narrow" className="items-start gap-3">
        <p className="px-3 text-[0.875rem] font-medium">Агент не найден</p>
        <Link
          href="/agents"
          className="flex items-center gap-1.5 px-3 text-[0.8125rem] text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          Все агенты
        </Link>
      </PageContainer>
    )
  }

  return (
    <>
      <PageContainer width="narrow">
        <Link
          href="/agents"
          className="flex w-fit items-center gap-1.5 px-3 text-[0.75rem] text-subtle transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          Агенты
        </Link>

        <header className="flex flex-col gap-4 px-3 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex min-w-0 flex-col gap-2">
            <h1 className="text-[1.375rem] font-semibold tracking-tight">{agent.name}</h1>
            <p className="max-w-[560px] text-[0.8125rem] leading-relaxed text-muted-foreground">{agent.purpose}</p>
            <AgentStatusTag status={agent.status} className="mt-0.5" />
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Button size="sm" onClick={() => setTaskOpen(true)} disabled={agent.status === "disabled"}>
              Дать задачу
            </Button>
            <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
              Редактировать
            </Button>
          </div>
        </header>

        <div className="grid gap-6 px-3 lg:grid-cols-[minmax(0,1fr)_260px] lg:gap-8">
          <div className="flex min-w-0 flex-col gap-7">
            <Section title="Роль">
              <p className="max-w-[640px] text-[0.8125rem] leading-relaxed text-muted-foreground">{agent.role}</p>
            </Section>

            <Section title="Текущая работа">
              <CurrentWork agent={agent} onStop={() => stop(agent.id)} />
            </Section>

            <Section title="Последние задачи">
              {agent.history.length ? (
                <ul className="flex flex-col divide-y divide-border/60">
                  {agent.history.map((run) => (
                    <li key={run.id} className="flex items-center justify-between gap-3 py-2.5">
                      <div className="min-w-0">
                        <p className="truncate text-[0.8125rem] text-foreground">{run.title}</p>
                        {run.project ? <p className="text-[0.6875rem] text-subtle">{run.project}</p> : null}
                      </div>
                      <div className="flex shrink-0 items-center gap-2.5">
                        <span className="text-[0.6875rem] text-subtle tabular-nums">{run.finishedAt}</span>
                        <span
                          className={cn(
                            "text-[0.6875rem]",
                            run.outcome === "done"
                              ? "text-success"
                              : run.outcome === "failed"
                                ? "text-danger"
                                : "text-muted-foreground",
                          )}
                        >
                          {outcomeLabel[run.outcome]}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-[0.75rem] text-subtle">Пока ничего не делал.</p>
              )}
            </Section>

            <Section title="Навыки">
              {agentSkills.length ? (
                <div className="flex flex-col gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {agentSkills.map((skill) => (
                      <Link key={skill.id} href="/skills">
                        <Chip>{skill.name}</Chip>
                      </Link>
                    ))}
                  </div>
                  <Link
                    href="/skills"
                    className="text-[0.75rem] text-brand transition-colors hover:text-brand/80"
                  >
                    Все навыки →
                  </Link>
                </div>
              ) : (
                <p className="text-[0.75rem] text-subtle">
                  Навыки не назначены.{" "}
                  <Link href="/skills" className="text-brand transition-colors hover:text-brand/80">
                    Открыть библиотеку
                  </Link>
                </p>
              )}
            </Section>

            <Section title="Tools">
              <div className="flex flex-wrap gap-1.5">
                {agent.tools.map((tool) => (
                  <Chip key={tool} muted>
                    {tool}
                  </Chip>
                ))}
              </div>
            </Section>
          </div>

<aside className="flex flex-col gap-3 lg:sticky lg:top-6">
  <div className="rounded-xl bg-surface p-3.5">
  <p className="mb-2 text-[0.6875rem] text-subtle">Модель агента</p>
  <ModelControls stacked value={getPreference(agent.id)} onChange={(value) => setPreference(agent.id, value)} />
  </div>
  <div className="flex flex-col divide-y divide-border/60 rounded-xl bg-surface px-3.5 py-1">
              <MetaRow label="Модель">{preferenceLabel(getPreference(agent.id))}</MetaRow>
              <MetaRow label="Проекты">{projectScopeLabel(agent.projectSlugs)}</MetaRow>
              <MetaRow label="Статус">{agent.status === "disabled" ? "Отключён" : "Активен"}</MetaRow>
              <MetaRow label="Задач сегодня">
                <span className="tabular-nums">{agent.tasksToday}</span>
              </MetaRow>
              <MetaRow label="Usage сегодня">
                <span className="tabular-nums">{agent.tokensToday} tokens</span>
              </MetaRow>
            </div>

            {agent.locked ? (
              <p className="px-1 text-[0.6875rem] leading-relaxed text-subtle">
                Hermes управляет остальными агентами, поэтому его нельзя отключить.
              </p>
            ) : (
              <Button variant="outline" size="sm" onClick={() => toggleEnabled(agent.id)}>
                <Power />
                {agent.status === "disabled" ? "Включить агента" : "Отключить агента"}
              </Button>
            )}
          </aside>
        </div>
      </PageContainer>

      <AgentForm
        open={editOpen}
        agent={agent}
        onClose={() => setEditOpen(false)}
        onSave={(next) => {
          save(next)
          setEditOpen(false)
        }}
      />

      <GiveTask
        agent={taskOpen ? agent : null}
        onClose={() => setTaskOpen(false)}
        onSubmit={(input) => {
          assign(agent.id, input)
          setTaskOpen(false)
        }}
      />
    </>
  )
}
