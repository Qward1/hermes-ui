"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { ArrowDown, ArrowUp, ChevronRight, Plus, Trash2, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { useAgents } from "@/components/agents/agents-store"
import { LimitsBlock } from "@/components/tasks/pipeline/pipeline-primitives"
import {
  proposePlan,
  resourceModes,
  type AgentExecution,
  type AgentStep,
  type ResourceMode,
} from "@/lib/pipeline-data"
import type { Task } from "@/lib/tasks-data"

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-[0.8125rem] font-medium text-foreground">{title}</h3>
      {children}
    </section>
  )
}

/**
 * Compact planning surface: refine the idea, review what Hermes proposes,
 * edit the chain, pick a resource mode, then launch. Not a chat.
 */
export function PlanSheet({
  task,
  execution,
  onClose,
  onSavePlan,
  onSetResourceMode,
  onLaunch,
}: {
  task: Task
  execution: AgentExecution
  onClose: () => void
  onSavePlan: (input: { plan: AgentStep[]; goal?: string; deliverables?: string[] }) => void
  onSetResourceMode: (mode: ResourceMode) => void
  onLaunch: () => void
}) {
  const { agents } = useAgents()
  // Only enabled, non-orchestrator agents can be planned in.
  const selectable = useMemo(
    () => agents.filter((agent) => !agent.locked && agent.status !== "disabled"),
    [agents],
  )

  const proposal = useMemo(
    () => proposePlan({ title: task.title, idea: execution.idea }),
    [task.title, execution.idea],
  )

  // Existing plans are respected; a bare idea gets Hermes' proposal as a start.
  const [plan, setPlan] = useState<AgentStep[]>(
    execution.plan.length ? execution.plan : proposal.plan,
  )
  const [editing, setEditing] = useState(execution.plan.length === 0)
  const [addOpen, setAddOpen] = useState(false)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onClose])

  const goal = execution.goal ?? proposal.goal
  const deliverables = execution.deliverables ?? proposal.deliverables
  const canLaunch = plan.some((step) => step.status !== "skipped")

  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction
    if (target < 0 || target >= plan.length) return
    const next = [...plan]
    ;[next[index], next[target]] = [next[target], next[index]]
    setPlan(next)
  }

  const commit = (nextPlan: AgentStep[]) => {
    setPlan(nextPlan)
    onSavePlan({ plan: nextPlan, goal, deliverables })
  }

  return (
    <>
      <button
        type="button"
        aria-label="Закрыть план"
        onClick={onClose}
        className="fixed inset-0 z-40 bg-background/70 md:bg-background/40"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`План: ${task.title}`}
        className="fixed inset-0 z-50 flex flex-col bg-surface md:inset-y-0 md:right-0 md:left-auto md:w-[460px] md:border-l md:border-border"
      >
        <header className="flex shrink-0 items-start gap-3 px-4 pt-4 pb-3 md:px-5">
          <div className="min-w-0 flex-1">
            <p className="text-[0.6875rem] text-subtle">{task.projectName}</p>
            <h2 className="mt-0.5 text-[0.9375rem] leading-snug font-semibold text-pretty text-foreground">
              {task.title}
            </h2>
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
          <Block title="Исходная идея">
            <p className="text-[0.8125rem] leading-relaxed text-muted-foreground">{execution.idea}</p>
          </Block>

          <Block title="Цель">
            <p className="text-[0.8125rem] leading-relaxed text-muted-foreground">{goal}</p>
          </Block>

          <Block title="Hermes предлагает">
            <ol className="flex flex-col gap-1.5">
              {proposal.reasons.map((entry, index) => (
                <li key={`${entry.agentId}-${index}`} className="flex items-baseline gap-2">
                  <span className="w-3.5 shrink-0 text-[0.75rem] text-subtle tabular-nums">{index + 1}.</span>
                  <p className="min-w-0 text-[0.8125rem] leading-snug text-muted-foreground">
                    <Link
                      href={`/agents/${entry.agentId}`}
                      className="rounded-md font-medium text-foreground transition-colors outline-none hover:text-brand focus-visible:ring-2 focus-visible:ring-ring/60"
                    >
                      {agentLabel(entry.agentId, selectable)}
                    </Link>
                    {" — "}
                    {entry.reason}
                  </p>
                </li>
              ))}
            </ol>
            <p className="mt-1 text-[0.6875rem] leading-relaxed text-subtle">
              В реальной системе Hermes может выбрать агентов сам. План можно изменить.
            </p>
          </Block>

          {deliverables?.length ? (
            <Block title="Ожидаемый результат">
              <ul className="flex flex-col gap-1">
                {deliverables.map((item) => (
                  <li key={item} className="flex items-baseline gap-2">
                    <span aria-hidden className="mt-1.5 size-1 shrink-0 rounded-full bg-subtle/70" />
                    <span className="text-[0.8125rem] leading-snug text-muted-foreground">{item}</span>
                  </li>
                ))}
              </ul>
            </Block>
          ) : null}

          {/* Execution preview / editor. */}
          <section className="flex flex-col gap-2">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="text-[0.8125rem] font-medium text-foreground">План выполнения</h3>
              <button
                type="button"
                onClick={() => setEditing((value) => !value)}
                className="h-7 rounded-md px-2 text-[0.75rem] text-muted-foreground transition-colors outline-none hover:bg-elevated hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60"
              >
                {editing ? "Готово" : "Изменить план"}
              </button>
            </div>

            {plan.length === 0 ? (
              <p className="rounded-lg bg-elevated/50 px-3 py-4 text-center text-[0.75rem] text-subtle">
                Нет шагов. Добавьте агента.
              </p>
            ) : (
              <ul className="flex flex-col gap-1">
                {plan.map((step, index) => (
                  <li
                    key={`${step.agentId}-${index}`}
                    className="flex items-center gap-2 rounded-lg bg-elevated/60 px-2.5 py-2"
                  >
                    <span className="w-3.5 shrink-0 text-[0.6875rem] text-subtle tabular-nums">{index + 1}</span>

                    {editing ? (
                      <select
                        aria-label={`Агент шага ${index + 1}`}
                        value={step.agentId}
                        onChange={(event) => {
                          const next = [...plan]
                          next[index] = { ...step, agentId: event.target.value }
                          setPlan(next)
                        }}
                        className="h-7 min-w-0 flex-1 rounded-md bg-surface px-1.5 text-[0.8125rem] text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
                      >
                        {selectable.map((agent) => (
                          <option key={agent.id} value={agent.id}>
                            {agent.name}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span
                        className={cn(
                          "min-w-0 flex-1 text-[0.8125rem]",
                          step.status === "skipped" ? "text-subtle line-through" : "text-foreground",
                        )}
                      >
                        {agentLabel(step.agentId, selectable)}
                      </span>
                    )}

                    {editing ? (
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
                          disabled={index === plan.length - 1}
                          onClick={() => move(index, 1)}
                        >
                          <ArrowDown className="size-3.5" />
                        </IconAction>
                        <button
                          type="button"
                          onClick={() => {
                            const next = [...plan]
                            next[index] = {
                              ...step,
                              status: step.status === "skipped" ? "pending" : "skipped",
                            }
                            setPlan(next)
                          }}
                          className="h-7 rounded-md px-1.5 text-[0.6875rem] text-muted-foreground transition-colors outline-none hover:bg-surface hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60"
                        >
                          {step.status === "skipped" ? "Вернуть" : "Пропустить"}
                        </button>
                        <IconAction
                          label={`Удалить шаг ${index + 1}`}
                          onClick={() => setPlan(plan.filter((_, i) => i !== index))}
                          danger
                        >
                          <Trash2 className="size-3.5" />
                        </IconAction>
                      </div>
                    ) : (
                      <span className="shrink-0 text-[0.6875rem] text-subtle">
                        {step.status === "skipped" ? "пропущен" : ""}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}

            {editing ? (
              <div className="flex flex-col gap-1.5">
                {addOpen ? (
                  <div className="flex flex-wrap gap-1">
                    {selectable.map((agent) => (
                      <button
                        key={agent.id}
                        type="button"
                        onClick={() => {
                          setPlan([...plan, { agentId: agent.id, status: "pending" }])
                          setAddOpen(false)
                        }}
                        className="h-7 rounded-md bg-elevated px-2 text-[0.75rem] text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60"
                      >
                        {agent.name}
                      </button>
                    ))}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setAddOpen(true)}
                    className="flex h-8 items-center gap-1.5 self-start rounded-lg px-2 text-[0.8125rem] text-muted-foreground transition-colors outline-none hover:bg-elevated hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60"
                  >
                    <Plus className="size-3.5" />
                    Добавить агента
                  </button>
                )}
              </div>
            ) : null}
          </section>

          <Block title="Режим выполнения">
            <div role="radiogroup" aria-label="Режим выполнения" className="flex flex-col gap-1">
              {resourceModes.map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  role="radio"
                  aria-checked={execution.resourceMode === mode.id}
                  onClick={() => onSetResourceMode(mode.id)}
                  className={cn(
                    "flex flex-col gap-0.5 rounded-lg px-2.5 py-2 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
                    execution.resourceMode === mode.id
                      ? "bg-brand-muted"
                      : "bg-elevated/50 hover:bg-elevated",
                  )}
                >
                  <span
                    className={cn(
                      "text-[0.8125rem]",
                      execution.resourceMode === mode.id ? "font-medium text-brand" : "text-foreground",
                    )}
                  >
                    {mode.label}
                  </span>
                  <span className="text-[0.6875rem] leading-snug text-muted-foreground">{mode.hint}</span>
                </button>
              ))}
            </div>
          </Block>

          <Block title="Лимиты">
            <LimitsBlock limits={execution.providerLimits} />
          </Block>

          <Link
            href="/chats"
            className="inline-flex items-center gap-0.5 self-start rounded-md text-[0.8125rem] text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60"
          >
            Открыть в чате
            <ChevronRight className="size-3.5" />
          </Link>
        </div>

        {/* Nothing executes until this footer is used. */}
        <footer className="flex shrink-0 items-center gap-2 border-t border-border bg-surface px-4 py-3 md:px-5">
          <button
            type="button"
            disabled={!canLaunch}
            onClick={() => {
              onSavePlan({ plan, goal, deliverables })
              onLaunch()
              onClose()
            }}
            className="h-9 flex-1 rounded-lg bg-brand text-[0.8125rem] font-medium text-brand-foreground transition-opacity outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring/60 disabled:opacity-40"
          >
            Запустить
          </button>
          <button
            type="button"
            onClick={() => {
              commit(plan)
              onClose()
            }}
            className="h-9 rounded-lg px-3 text-[0.8125rem] text-muted-foreground transition-colors outline-none hover:bg-elevated hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60"
          >
            Сохранить
          </button>
        </footer>
      </aside>
    </>
  )
}

function agentLabel(id: string, list: { id: string; name: string }[]): string {
  return list.find((agent) => agent.id === id)?.name ?? id
}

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
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "grid size-7 place-items-center rounded-md transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60 disabled:opacity-30",
        danger
          ? "text-subtle hover:bg-danger/10 hover:text-danger"
          : "text-subtle hover:bg-surface hover:text-foreground",
      )}
    >
      {children}
    </button>
  )
}
