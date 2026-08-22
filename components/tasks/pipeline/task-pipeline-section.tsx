"use client"

import { useState } from "react"
import { UserPlus } from "lucide-react"
import { AssignAgentSheet } from "@/components/tasks/pipeline/assign-agent-sheet"
import {
  ApprovalBlock,
  PlanChain,
  StepList,
  UsageBlock,
} from "@/components/tasks/pipeline/pipeline-primitives"
import { usePipeline } from "@/components/tasks/pipeline/pipeline-store"
import { agentName, resourceModeLabel, stageLabel } from "@/lib/pipeline-data"
import type { Task } from "@/lib/tasks-data"

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <span className="shrink-0 text-[0.6875rem] text-subtle">{label}</span>
      <div className="min-w-0 text-right">{children}</div>
    </div>
  )
}

/**
 * Added to the existing Task Drawer when a task has an execution.
 * Everything else in the drawer stays untouched.
 */
export function TaskPipelineSection({ task }: { task: Task }) {
  const pipeline = usePipeline()
  const execution = pipeline.byTaskId(task.id)
  const [assignOpen, setAssignOpen] = useState(false)

  if (!execution) return null

  const running = execution.currentStep !== undefined ? execution.plan[execution.currentStep] : undefined

  return (
    <section className="flex flex-col gap-3 rounded-xl bg-elevated/50 p-3">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="text-[0.8125rem] font-medium text-foreground">Agent Pipeline</h3>
        <span className="text-[0.6875rem] text-subtle">{stageLabel[execution.stage]}</span>
      </div>

      <ApprovalBlock
        execution={execution}
        onResolve={(approved) => pipeline.resolveApproval(task.id, approved)}
      />

      {execution.plan.length > 0 ? (
        <>
          <div className="flex flex-col gap-1.5">
            <span className="text-[0.6875rem] text-subtle">План</span>
            <PlanChain plan={execution.plan} />
          </div>

          <StepList plan={execution.plan} />
        </>
      ) : (
        <p className="text-[0.75rem] text-subtle">План ещё не составлен.</p>
      )}

      <div className="flex flex-col gap-1.5 border-t border-border/60 pt-2.5">
        {running ? (
          <Row label="Текущий этап">
            <span className="text-[0.8125rem] text-foreground">{agentName(running.agentId)}</span>
          </Row>
        ) : null}
        <Row label="Режим">
          <span className="text-[0.8125rem] text-muted-foreground">
            {resourceModeLabel[execution.resourceMode]}
          </span>
        </Row>
        {execution.cycle && execution.cycle > 1 ? (
          <Row label="Цикл">
            <span className="text-[0.8125rem] text-muted-foreground tabular-nums">{execution.cycle}</span>
          </Row>
        ) : null}
      </div>

      {execution.plan.some((step) => step.tokens) ? (
        <div className="flex flex-col gap-1.5 border-t border-border/60 pt-2.5">
          <span className="text-[0.6875rem] text-subtle">Usage</span>
          <UsageBlock execution={execution} />
        </div>
      ) : null}

      {execution.activity.length > 0 ? (
        <div className="flex flex-col gap-1.5 border-t border-border/60 pt-2.5">
          <span className="text-[0.6875rem] text-subtle">Последняя активность</span>
          <ul className="flex flex-col gap-1">
            {execution.activity.slice(0, 4).map((event) => (
              <li key={event.id} className="flex items-baseline gap-2.5">
                <span className="w-16 shrink-0 text-[0.6875rem] text-subtle/80 tabular-nums">{event.at}</span>
                <span className="min-w-0 text-[0.75rem] leading-snug text-subtle">{event.text}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-1.5 border-t border-border/60 pt-2.5">
        <button
          type="button"
          onClick={() => setAssignOpen(true)}
          className="flex h-8 items-center gap-1.5 rounded-lg bg-surface px-2.5 text-[0.8125rem] text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60"
        >
          <UserPlus className="size-3.5" />
          Передать агенту
        </button>

        {running ? (
          <button
            type="button"
            onClick={() => pipeline.advance(task.id)}
            className="h-8 rounded-lg px-2.5 text-[0.8125rem] text-muted-foreground transition-colors outline-none hover:bg-surface hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60"
          >
            Завершить этап
          </button>
        ) : null}
      </div>

      {assignOpen ? (
        <AssignAgentSheet
          taskTitle={task.title}
          onClose={() => setAssignOpen(false)}
          onAssign={(agentId) => pipeline.assignAgent(task.id, agentId)}
        />
      ) : null}
    </section>
  )
}
