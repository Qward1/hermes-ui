import Link from "next/link"
import { Check, ChevronRight, Minus, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  agentName,
  formatTokens,
  stepStatusLabel,
  totalTokens,
  type AgentExecution,
  type AgentStep,
  type ProviderLimit,
} from "@/lib/pipeline-data"

/** Compact inline chain: "Analyzer → Coder → Tester". */
export function PlanChain({ plan, className }: { plan: AgentStep[]; className?: string }) {
  const visible = plan.filter((step) => step.status !== "skipped")
  if (!visible.length) return null

  return (
    <p className={cn("flex min-w-0 flex-wrap items-center gap-x-1 gap-y-0.5 text-[0.75rem] leading-snug", className)}>
      {visible.map((step, index) => (
        <span key={`${step.agentId}-${index}`} className="inline-flex min-w-0 items-center gap-1">
          {index > 0 ? (
            <span aria-hidden className="text-subtle/60">
              →
            </span>
          ) : null}
          <span
            className={cn(
              step.status === "running"
                ? "font-medium text-foreground"
                : step.status === "done"
                  ? "text-muted-foreground"
                  : "text-subtle",
            )}
          >
            {agentName(step.agentId)}
          </span>
        </span>
      ))}
    </p>
  )
}

/** Step marker reused by the vertical chain: ✓ done, ● running, ○ pending. */
function StepMarker({ status }: { status: AgentStep["status"] }) {
  if (status === "done") {
    return (
      <span aria-hidden className="grid size-4 shrink-0 place-items-center text-success">
        <Check className="size-3.5" strokeWidth={2.5} />
      </span>
    )
  }
  if (status === "failed") {
    return (
      <span aria-hidden className="grid size-4 shrink-0 place-items-center text-danger">
        <X className="size-3.5" strokeWidth={2.5} />
      </span>
    )
  }
  if (status === "skipped") {
    return (
      <span aria-hidden className="grid size-4 shrink-0 place-items-center text-subtle/70">
        <Minus className="size-3.5" />
      </span>
    )
  }
  return (
    <span aria-hidden className="grid size-4 shrink-0 place-items-center">
      <span
        className={cn(
          "rounded-full",
          status === "running" ? "size-2 bg-success" : "size-1.5 border border-border-strong",
        )}
      />
    </span>
  )
}

/** Vertical agent chain with observable state per step. */
export function StepList({
  plan,
  showCodexLink = true,
  className,
}: {
  plan: AgentStep[]
  showCodexLink?: boolean
  className?: string
}) {
  return (
    <ul className={cn("flex flex-col gap-1.5", className)}>
      {plan.map((step, index) => (
        <li key={`${step.agentId}-${index}`} className="flex items-start gap-2">
          <StepMarker status={step.status} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <Link
                href={`/agents/${step.agentId}`}
                className={cn(
                  "rounded-md text-[0.8125rem] transition-colors outline-none hover:text-brand focus-visible:ring-2 focus-visible:ring-ring/60",
                  step.status === "running"
                    ? "font-medium text-foreground"
                    : step.status === "skipped"
                      ? "text-subtle line-through"
                      : "text-muted-foreground",
                )}
              >
                {agentName(step.agentId)}
              </Link>
              {step.status === "running" ? (
                <span className="text-[0.6875rem] text-success">{stepStatusLabel.running}</span>
              ) : step.status === "skipped" ? (
                <span className="text-[0.6875rem] text-subtle">{stepStatusLabel.skipped}</span>
              ) : null}
              {step.tokens ? (
                <span className="text-[0.6875rem] text-subtle tabular-nums">{formatTokens(step.tokens)}</span>
              ) : null}
            </div>

            {step.lastStep && step.status !== "pending" ? (
              <p className="mt-0.5 text-[0.75rem] leading-snug text-subtle">{step.lastStep}</p>
            ) : null}

            {showCodexLink && step.codexJobId ? (
              <Link
                href={`/codex/${step.codexJobId}`}
                className="mt-1 inline-flex items-center gap-0.5 rounded-md text-[0.6875rem] text-brand transition-colors outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring/60"
              >
                Использует Codex
                <ChevronRight className="size-3" />
              </Link>
            ) : null}
          </div>
        </li>
      ))}
    </ul>
  )
}

/** Provider limits. Absent data reads as "Недоступны", never as a full bar. */
export function LimitsBlock({ limits }: { limits?: ProviderLimit[] }) {
  if (!limits?.length) {
    return (
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-[0.75rem] text-muted-foreground">Лимиты Codex</span>
        <span className="text-[0.75rem] text-subtle">Недоступны</span>
      </div>
    )
  }

  return (
    <ul className="flex flex-col gap-1.5">
      {limits.map((limit) => (
        <li key={limit.label} className="flex items-baseline justify-between gap-2">
          <span className="text-[0.75rem] text-muted-foreground">{limit.label}</span>
          <span className="text-[0.75rem] text-foreground tabular-nums">
            {limit.availablePercent}% доступно
          </span>
        </li>
      ))}
    </ul>
  )
}

/** Secondary usage summary — deliberately quiet. */
export function UsageBlock({ execution }: { execution: AgentExecution }) {
  const used = execution.plan.filter((step) => step.tokens)
  if (!used.length) return null
  const total = totalTokens(execution.plan)

  return (
    <div className="flex flex-col gap-1">
      {used.map((step, index) => (
        <div key={`${step.agentId}-${index}`} className="flex min-w-0 items-baseline justify-between gap-3">
          <span className="min-w-0 truncate text-[0.75rem] text-subtle">{agentName(step.agentId)}</span>
          <span className="shrink-0 whitespace-nowrap text-[0.75rem] text-subtle tabular-nums">{formatTokens(step.tokens!)} tokens</span>
        </div>
      ))}
      <div className="mt-0.5 flex items-baseline justify-between gap-2 border-t border-border/60 pt-1">
        <span className="text-[0.75rem] text-muted-foreground">Всего</span>
        <span className="text-[0.75rem] text-muted-foreground tabular-nums">{formatTokens(total)} tokens</span>
      </div>
    </div>
  )
}

/** The approval boundary. Cannot be disabled anywhere in the UI. */
export function ApprovalBlock({
  execution,
  onResolve,
}: {
  execution: AgentExecution
  onResolve: (approved: boolean) => void
}) {
  if (!execution.pendingApproval) return null

  return (
    <div className="rounded-lg border border-warning/40 bg-warning/10 p-2.5">
      <p className="text-[0.75rem] font-medium text-warning">Требуется подтверждение</p>
      <p className="mt-1 text-[0.8125rem] leading-snug text-foreground">{execution.pendingApproval.title}</p>
      <p className="mt-1 text-[0.75rem] leading-snug text-muted-foreground">{execution.pendingApproval.detail}</p>
      <div className="mt-2.5 grid min-w-0 grid-cols-1 gap-1.5 min-[360px]:grid-cols-2 md:grid-cols-1">
        <Button
          type="button"
          size="sm"
          onClick={(event) => {
            event.stopPropagation()
            onResolve(true)
          }}
          variant="outline"
          className="w-full min-w-0 border-brand/35 bg-brand/10 text-brand transition-[transform,background-color,border-color,box-shadow] duration-200 hover:[transform:translateY(-1px)] hover:border-brand/55 hover:bg-brand/15 hover:text-brand hover:shadow-sm active:[transform:translateY(0)]"
        >
          Подтвердить
        </Button>
        <Button
          type="button"
          size="sm"
          variant="destructive"
          onClick={(event) => {
            event.stopPropagation()
            onResolve(false)
          }}
          className="w-full min-w-0 border border-destructive/30 transition-[transform,background-color,border-color,box-shadow] duration-200 hover:[transform:translateY(-1px)] hover:border-destructive/50 hover:shadow-sm active:[transform:translateY(0)]"
        >
          Отклонить
        </Button>
      </div>
    </div>
  )
}
