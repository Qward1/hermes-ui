"use client"

import { cn } from "@/lib/utils"
import { ApprovalBlock, PlanChain } from "@/components/tasks/pipeline/pipeline-primitives"
import { agentName, formatTokens, totalTokens, type AgentExecution } from "@/lib/pipeline-data"
import type { Task } from "@/lib/tasks-data"

/** One pipeline task. Compact enough to scan a whole column at once. */
export function PipelineCard({
  task,
  execution,
  selected,
  onOpen,
  onDiscuss,
  onPrepare,
  onAdvance,
  onResolveApproval,
  onReview,
}: {
  task: Task
  execution: AgentExecution
  selected: boolean
  onOpen: (taskId: string) => void
  onDiscuss: (taskId: string) => void
  onPrepare: (taskId: string) => void
  onAdvance: (taskId: string) => void
  onResolveApproval: (taskId: string, approved: boolean) => void
  onReview: (taskId: string) => void
}) {
  const running = execution.currentStep !== undefined ? execution.plan[execution.currentStep] : undefined
  const total = totalTokens(execution.plan)
  const allDone = execution.plan.length > 0 && execution.plan.every((step) => step.status !== "pending")

  return (
    <article
      className={cn(
        "flex flex-col gap-2 rounded-lg bg-surface p-2.5 transition-colors",
        selected && "ring-1 ring-brand/40",
      )}
    >
      {/* The card body opens the task drawer; actions below stop propagation. */}
      <button
        type="button"
        onClick={() => onOpen(task.id)}
        className="flex flex-col gap-1.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
      >
        <p className="text-[0.6875rem] text-subtle">{task.projectName}</p>
        <p className="text-[0.8125rem] leading-snug font-medium text-pretty text-foreground">{task.title}</p>
      </button>

      {execution.plan.length > 0 ? <PlanChain plan={execution.plan} /> : null}

      {/* Current worker: status + elapsed only, never a percentage. */}
      {running ? (
        <div className="flex flex-col gap-0.5">
          <span className="flex items-center gap-1.5 text-[0.6875rem]">
            <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-success" />
            <span className="font-medium text-muted-foreground">{agentName(running.agentId)} работает</span>
            {task.run?.elapsed ? (
              <>
                <span aria-hidden className="text-subtle/70">
                  ·
                </span>
                <span className="text-subtle tabular-nums">{task.run.elapsed}</span>
              </>
            ) : null}
          </span>
          {running.lastStep ? (
            <p className="text-[0.6875rem] leading-snug text-subtle">Последнее: {running.lastStep}</p>
          ) : null}
        </div>
      ) : execution.stage === "ready" ? (
        <p className="text-[0.6875rem] text-muted-foreground">Готово к запуску</p>
      ) : execution.stage === "review" && allDone ? (
        <p className="text-[0.6875rem] text-muted-foreground">Все этапы завершены</p>
      ) : null}

      {execution.stage === "review" && execution.testsResult && execution.testsResult !== "—" ? (
        <p className="text-[0.6875rem] text-subtle">
          Tests <span className="tabular-nums text-muted-foreground">{execution.testsResult}</span>
          {total > 0 ? (
            <>
              <span aria-hidden className="mx-1.5 text-subtle/60">
                ·
              </span>
              <span className="tabular-nums">{formatTokens(total)} tokens</span>
            </>
          ) : null}
        </p>
      ) : null}

      <ApprovalBlock
        execution={execution}
        onResolve={(approved) => onResolveApproval(task.id, approved)}
      />

      {/* Stage-specific actions. Every one of these does something. */}
      <div className="flex flex-wrap items-center gap-1">
        {execution.stage === "idea" ? (
          <CardAction label="Разобрать с Hermes" primary onClick={() => onDiscuss(task.id)} />
        ) : null}

        {execution.stage === "preparing" ? (
          <CardAction label="Открыть план" primary onClick={() => onPrepare(task.id)} />
        ) : null}

        {execution.stage === "ready" ? (
          <>
            <CardAction label="Запустить" primary onClick={() => onPrepare(task.id)} />
            <CardAction label="Изменить план" onClick={() => onPrepare(task.id)} />
          </>
        ) : null}

        {(execution.stage === "executing" || execution.stage === "checking") && running ? (
          <CardAction label="Завершить этап" onClick={() => onAdvance(task.id)} />
        ) : null}

        {execution.stage === "review" ? (
          <CardAction label="Посмотреть результат" primary onClick={() => onReview(task.id)} />
        ) : null}
      </div>
    </article>
  )
}

function CardAction({
  label,
  onClick,
  primary,
}: {
  label: string
  onClick: () => void
  primary?: boolean
}) {
  return (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation()
        onClick()
      }}
      className={cn(
        "h-7 rounded-md px-2 text-[0.75rem] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
        primary
          ? "bg-brand-muted font-medium text-brand hover:bg-brand/20"
          : "text-muted-foreground hover:bg-elevated hover:text-foreground",
      )}
    >
      {label}
    </button>
  )
}
