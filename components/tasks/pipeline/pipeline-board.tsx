"use client"

import { useMemo, useState } from "react"
import { cn } from "@/lib/utils"
import { PipelineCard } from "@/components/tasks/pipeline/pipeline-card"
import { PlanSheet } from "@/components/tasks/pipeline/plan-sheet"
import { ReviewSheet } from "@/components/tasks/pipeline/review-sheet"
import { usePipeline } from "@/components/tasks/pipeline/pipeline-store"
import {
  mobileStageGroups,
  needsAttention,
  stages,
  type AgentExecution,
  type PipelineStage,
} from "@/lib/pipeline-data"
import type { Task } from "@/lib/tasks-data"

type PipelineFilter = "all" | "active" | "attention"

const filters: { id: PipelineFilter; label: string }[] = [
  { id: "all", label: "Все" },
  { id: "active", label: "Активные" },
  { id: "attention", label: "Нужен мой ответ" },
]

/** Kanban optimised for agent work. Seven columns on desktop, tabs on mobile. */
export function PipelineBoard({
  tasks,
  selectedId,
  onOpenTask,
}: {
  tasks: Task[]
  selectedId: string | null
  onOpenTask: (taskId: string) => void
}) {
  const pipeline = usePipeline()
  const [filter, setFilter] = useState<PipelineFilter>("all")
  const [mobileGroup, setMobileGroup] = useState(mobileStageGroups[0].id)
  const [planTaskId, setPlanTaskId] = useState<string | null>(null)
  const [reviewTaskId, setReviewTaskId] = useState<string | null>(null)

  const taskById = useMemo(() => new Map(tasks.map((task) => [task.id, task])), [tasks])

  // Only executions whose task is visible under the page's own filters.
  const visible = useMemo(
    () =>
      pipeline.executions.filter((execution) => {
        if (!taskById.has(execution.taskId)) return false
        if (filter === "active") {
          return execution.stage === "executing" || execution.stage === "checking"
        }
        if (filter === "attention") return needsAttention(execution)
        return true
      }),
    [pipeline.executions, taskById, filter],
  )

  const summary = useMemo(() => {
    const all = pipeline.executions.filter((execution) => taskById.has(execution.taskId))
    const running = all.filter((e) => e.stage === "executing" || e.stage === "checking").length
    const waiting = all.filter((e) => e.stage === "ready").length
    const review = all.filter((e) => e.stage === "review").length
    const parts: string[] = []
    if (running) parts.push(`${running} ${running === 1 ? "выполняется" : "выполняются"}`)
    if (waiting) parts.push(`${waiting} ${waiting === 1 ? "ждёт" : "ждут"} запуска`)
    if (review) parts.push(`${review} на review`)
    return parts.join(" · ") || "Нет активных пайплайнов"
  }, [pipeline.executions, taskById])

  const byStage = (stage: PipelineStage) => visible.filter((execution) => execution.stage === stage)

  const planTask = planTaskId ? taskById.get(planTaskId) : undefined
  const planExecution = planTaskId ? pipeline.byTaskId(planTaskId) : undefined
  const reviewTask = reviewTaskId ? taskById.get(reviewTaskId) : undefined
  const reviewExecution = reviewTaskId ? pipeline.byTaskId(reviewTaskId) : undefined

  const renderCard = (execution: AgentExecution) => {
    const task = taskById.get(execution.taskId)
    if (!task) return null
    return (
      <PipelineCard
        key={execution.taskId}
        task={task}
        execution={execution}
        selected={selectedId === task.id}
        onOpen={onOpenTask}
        onDiscuss={setPlanTaskId}
        onPrepare={setPlanTaskId}
        onAdvance={pipeline.advance}
        onResolveApproval={pipeline.resolveApproval}
        onReview={setReviewTaskId}
      />
    )
  }

  const activeGroup = mobileStageGroups.find((group) => group.id === mobileGroup) ?? mobileStageGroups[0]

  return (
    <>
      <div className="flex flex-col gap-4">
        {/* Compact summary — a sentence, not stat cards. */}
        <div className="flex flex-col gap-2.5 px-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[0.8125rem] text-muted-foreground">{summary}</p>

          <div
            role="tablist"
            aria-label="Фильтр пайплайна"
            className="flex shrink-0 items-center gap-1 self-start rounded-lg bg-surface p-0.5"
          >
            {filters.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={filter === item.id}
                onClick={() => setFilter(item.id)}
                className={cn(
                  "h-7 rounded-[7px] px-2.5 text-[0.75rem] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
                  filter === item.id
                    ? "bg-elevated font-medium text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Mobile: stage tabs instead of seven cramped columns. */}
        <div className="md:hidden">
          <div
            role="tablist"
            aria-label="Этап"
            className="-mx-1 flex items-center gap-1 overflow-x-auto px-1 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {mobileStageGroups.map((group) => {
              const count = group.stages.reduce((sum, stage) => sum + byStage(stage).length, 0)
              return (
                <button
                  key={group.id}
                  type="button"
                  role="tab"
                  aria-selected={mobileGroup === group.id}
                  onClick={() => setMobileGroup(group.id)}
                  className={cn(
                    "flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-[0.8125rem] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
                    mobileGroup === group.id
                      ? "bg-brand-muted font-medium text-brand"
                      : "bg-surface text-muted-foreground",
                  )}
                >
                  {group.label}
                  <span className="text-[0.6875rem] text-subtle tabular-nums">{count}</span>
                </button>
              )
            })}
          </div>

          <div className="flex flex-col gap-1.5">
            {activeGroup.stages.flatMap((stage) => byStage(stage)).map(renderCard)}
            {activeGroup.stages.every((stage) => byStage(stage).length === 0) ? (
              <p className="rounded-xl bg-surface/60 px-4 py-10 text-center text-[0.8125rem] text-subtle">
                Пусто
              </p>
            ) : null}
          </div>
        </div>

        {/* Desktop: all seven stages, horizontally scrollable. */}
        <div className="-mx-4 hidden overflow-x-auto px-4 pb-1 md:mx-0 md:block md:px-0 [scrollbar-width:thin]">
          <div className="grid min-w-[1180px] grid-cols-7 gap-2">
            {stages.map((stage) => {
              const items = byStage(stage.id)
              return (
                <section key={stage.id} aria-label={stage.label} className="flex min-w-0 flex-col">
                  <header className="flex items-baseline justify-between gap-2 px-1.5 pt-1 pb-2">
                    <h3 className="truncate text-[0.6875rem] font-medium tracking-wide text-muted-foreground uppercase">
                      {stage.label}
                    </h3>
                    <span className="shrink-0 text-[0.6875rem] text-subtle tabular-nums">{items.length}</span>
                  </header>
                  <div className="flex flex-col gap-1.5">
                    {items.map(renderCard)}
                    {items.length === 0 ? (
                      <p className="px-1.5 py-6 text-center text-[0.6875rem] text-subtle/70">Пусто</p>
                    ) : null}
                  </div>
                </section>
              )
            })}
          </div>
        </div>
      </div>

      {planTask && planExecution ? (
        <PlanSheet
          task={planTask}
          execution={planExecution}
          onClose={() => setPlanTaskId(null)}
          onSavePlan={(input) => pipeline.savePlan(planTask.id, input)}
          onSetResourceMode={(mode) => pipeline.setResourceMode(planTask.id, mode)}
          onLaunch={() => pipeline.launch(planTask.id)}
        />
      ) : null}

      {reviewTask && reviewExecution ? (
        <ReviewSheet
          task={reviewTask}
          execution={reviewExecution}
          onClose={() => setReviewTaskId(null)}
          onAccept={() => pipeline.accept(reviewTask.id)}
          onReturn={(note) => pipeline.returnToWork(reviewTask.id, note)}
        />
      ) : null}
    </>
  )
}
