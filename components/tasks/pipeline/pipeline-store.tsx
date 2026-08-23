"use client"

import { createContext, useCallback, useContext, useMemo, useState } from "react"
import { services } from "@/data/services"
import {
  agentName,
  type AgentExecution,
  type AgentStep,
  type PipelineStage,
  type ResourceMode,
} from "@/lib/pipeline-data"

/** Mock clock: keeps activity timestamps plausible without faking precision. */
function now(): string {
  return new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" })
}

let activityId = 0
const nextActivityId = () => `act-${Date.now()}-${activityId++}`

type Store = {
  executions: AgentExecution[]
  byTaskId: (taskId: string) => AgentExecution | undefined
  /** Creates an execution for a task that has none yet. */
  ensure: (taskId: string, idea: string) => AgentExecution
  savePlan: (
    taskId: string,
    input: { plan: AgentStep[]; goal?: string; deliverables?: string[]; stage?: PipelineStage },
  ) => void
  setResourceMode: (taskId: string, mode: ResourceMode) => void
  launch: (taskId: string) => void
  /** Advances the mock execution one handoff. */
  advance: (taskId: string) => void
  resolveApproval: (taskId: string, approved: boolean) => void
  accept: (taskId: string) => void
  returnToWork: (taskId: string, note: string) => void
  assignAgent: (taskId: string, agentId: string) => void
}

const PipelineContext = createContext<Store | null>(null)

export function PipelineProvider({ children }: { children: React.ReactNode }) {
  const [executions, setExecutions] = useState<AgentExecution[]>(() => services.pipeline.listExecutions())

  const patch = useCallback((taskId: string, update: (current: AgentExecution) => AgentExecution) => {
    setExecutions((current) =>
      current.map((entry) => (entry.taskId === taskId ? update(entry) : entry)),
    )
  }, [])

  const byTaskId = useCallback(
    (taskId: string) => executions.find((entry) => entry.taskId === taskId),
    [executions],
  )

  const ensure = useCallback(
    (taskId: string, idea: string) => {
      const existing = executions.find((entry) => entry.taskId === taskId)
      if (existing) return existing
      const created: AgentExecution = {
        taskId,
        stage: "idea",
        idea,
        resourceMode: "standard",
        plan: [],
        activity: [],
      }
      setExecutions((current) => [...current, created])
      return created
    },
    [executions],
  )

  const savePlan = useCallback<Store["savePlan"]>(
    (taskId, input) => {
      patch(taskId, (current) => ({
        ...current,
        plan: input.plan,
        goal: input.goal ?? current.goal,
        deliverables: input.deliverables ?? current.deliverables,
        // Only move forward automatically; never drag a running task backwards.
        stage:
          input.stage ??
          (current.stage === "idea" || current.stage === "preparing" ? "ready" : current.stage),
        activity: [
          { id: nextActivityId(), at: now(), text: "План обновлён" },
          ...current.activity,
        ],
      }))
    },
    [patch],
  )

  const setResourceMode = useCallback<Store["setResourceMode"]>(
    (taskId, mode) => {
      patch(taskId, (current) => ({ ...current, resourceMode: mode }))
    },
    [patch],
  )

  const launch = useCallback<Store["launch"]>(
    (taskId) => {
      patch(taskId, (current) => {
        const firstIndex = current.plan.findIndex((step) => step.status !== "skipped")
        if (firstIndex === -1) return current
        const at = now()
        return {
          ...current,
          stage: "executing",
          currentStep: firstIndex,
          plan: current.plan.map((step, index) =>
            index === firstIndex
              ? { ...step, status: "running", startedAt: at, lastStep: "Принял задачу" }
              : step,
          ),
          activity: [
            { id: nextActivityId(), at, text: `Передано ${agentName(current.plan[firstIndex].agentId)}` },
            { id: nextActivityId(), at, text: "План запущен" },
            ...current.activity,
          ],
        }
      })
    },
    [patch],
  )

  const advance = useCallback<Store["advance"]>(
    (taskId) => {
      patch(taskId, (current) => {
        if (current.currentStep === undefined) return current
        const at = now()
        const index = current.currentStep
        const step = current.plan[index]
        if (!step) return current

        const finished: AgentStep = {
          ...step,
          status: "done",
          endedAt: at,
          tokens: step.tokens ?? 4200,
        }
        const plan = [...current.plan]
        plan[index] = finished

        // Next non-skipped step, if any.
        const nextIndex = plan.findIndex((entry, i) => i > index && entry.status !== "skipped")
        const activity = [
          { id: nextActivityId(), at, text: `${agentName(step.agentId)} завершил работу` },
          ...current.activity,
        ]

        if (nextIndex === -1) {
          return {
            ...current,
            plan,
            currentStep: undefined,
            stage: "review",
            testsResult: current.testsResult ?? "18/18",
            activity: [
              { id: nextActivityId(), at, text: "Все этапы завершены" },
              ...activity,
            ],
          }
        }

        plan[nextIndex] = {
          ...plan[nextIndex],
          status: "running",
          startedAt: at,
          lastStep: "Принял задачу",
        }

        // The last step in a plan reads as verification rather than building.
        const isLast = plan.slice(nextIndex + 1).every((entry) => entry.status === "skipped")

        return {
          ...current,
          plan,
          currentStep: nextIndex,
          stage: isLast ? "checking" : "executing",
          activity: [
            { id: nextActivityId(), at, text: `Передано ${agentName(plan[nextIndex].agentId)}` },
            ...activity,
          ],
        }
      })
    },
    [patch],
  )

  const resolveApproval = useCallback<Store["resolveApproval"]>(
    (taskId, approved) => {
      patch(taskId, (current) => {
        if (!current.pendingApproval) return current
        const at = now()
        return {
          ...current,
          pendingApproval: undefined,
          activity: [
            {
              id: nextActivityId(),
              at,
              text: approved
                ? `Подтверждено: ${current.pendingApproval.title}`
                : `Отклонено: ${current.pendingApproval.title}`,
            },
            ...current.activity,
          ],
        }
      })
    },
    [patch],
  )

  const accept = useCallback<Store["accept"]>(
    (taskId) => {
      patch(taskId, (current) => ({
        ...current,
        stage: "done",
        activity: [
          { id: nextActivityId(), at: now(), text: "Результат принят" },
          ...current.activity,
        ],
      }))
    },
    [patch],
  )

  const returnToWork = useCallback<Store["returnToWork"]>(
    (taskId, note) => {
      patch(taskId, (current) => {
        const at = now()
        // A new cycle re-runs the same agents, keeping usage from earlier rounds.
        const plan = current.plan.map((step) =>
          step.status === "skipped" ? step : { ...step, status: "pending" as const, endedAt: undefined, lastStep: undefined },
        )
        return {
          ...current,
          stage: "ready",
          plan,
          currentStep: undefined,
          testsResult: undefined,
          cycle: (current.cycle ?? 1) + 1,
          reworkNote: note,
          activity: [
            { id: nextActivityId(), at, text: `Возвращено в работу: ${note}` },
            ...current.activity,
          ],
        }
      })
    },
    [patch],
  )

  const assignAgent = useCallback<Store["assignAgent"]>(
    (taskId, agentId) => {
      patch(taskId, (current) => {
        const at = now()
        const step: AgentStep = {
          agentId,
          status: "running",
          startedAt: at,
          lastStep: "Принял задачу",
        }
        // Manual assignment appends a step and hands over immediately.
        const plan = current.plan.map((entry) =>
          entry.status === "running" ? { ...entry, status: "done" as const, endedAt: at } : entry,
        )
        return {
          ...current,
          plan: [...plan, step],
          currentStep: plan.length,
          stage: current.stage === "done" ? current.stage : "executing",
          activity: [
            { id: nextActivityId(), at, text: `Передано ${agentName(agentId)} вручную` },
            ...current.activity,
          ],
        }
      })
    },
    [patch],
  )

  const value = useMemo(
    () => ({
      executions,
      byTaskId,
      ensure,
      savePlan,
      setResourceMode,
      launch,
      advance,
      resolveApproval,
      accept,
      returnToWork,
      assignAgent,
    }),
    [
      executions,
      byTaskId,
      ensure,
      savePlan,
      setResourceMode,
      launch,
      advance,
      resolveApproval,
      accept,
      returnToWork,
      assignAgent,
    ],
  )

  return <PipelineContext.Provider value={value}>{children}</PipelineContext.Provider>
}

export function usePipeline(): Store {
  const context = useContext(PipelineContext)
  if (!context) throw new Error("usePipeline must be used inside PipelineProvider")
  return context
}
