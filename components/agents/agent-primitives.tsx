import Link from "next/link"
import { ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"
import {
  agentStatusLabel,
  projectNameBySlug,
  projectScopeLabel,
  type Agent,
  type AgentStatus,
} from "@/lib/agents-data"

export function AgentStatusTag({ status, className }: { status: AgentStatus; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 text-[0.6875rem]",
        status === "working" ? "text-success" : status === "idle" ? "text-muted-foreground" : "text-subtle",
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {agentStatusLabel[status]}
    </span>
  )
}

/** Small neutral chip reused for tools and skills. */
export function Chip({ children, muted }: { children: React.ReactNode; muted?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-2 py-1 text-[0.6875rem]",
        muted ? "bg-elevated/60 text-muted-foreground" : "bg-brand-muted text-brand",
      )}
    >
      {children}
    </span>
  )
}

/** One scannable line per agent. Detail lives on /agents/:id. */
export function AgentRow({ agent }: { agent: Agent }) {
  const currentProject = projectNameBySlug(agent.current?.projectSlug)

  return (
    <li>
      <Link
        href={`/agents/${agent.id}`}
        className={cn(
          "group flex w-full items-start gap-3 rounded-lg px-2.5 py-3 transition-colors outline-none hover:bg-surface focus-visible:ring-2 focus-visible:ring-ring/60",
          agent.status === "disabled" && "opacity-70",
        )}
      >
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-2.5 gap-y-1">
            <p className="text-[0.8125rem] font-medium text-foreground">{agent.name}</p>
            <p className="min-w-0 truncate text-[0.75rem] text-muted-foreground">{agent.role}</p>
          </div>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <AgentStatusTag status={agent.status} />
            {agent.status === "working" && agent.current ? (
              <>
                <span className="text-[0.6875rem] text-subtle tabular-nums">· {agent.current.elapsed}</span>
                <span aria-hidden className="text-subtle/50">·</span>
                <span className="min-w-0 truncate text-[0.6875rem] text-muted-foreground">
                  {currentProject ? `${currentProject} · ` : ""}
                  {agent.current.title}
                </span>
              </>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.6875rem] text-subtle">
            <span className="shrink-0">Model: {agent.model}</span>
            <span aria-hidden className="text-subtle/50">·</span>
            <span className="shrink-0">{`${agent.skills.length} ${agent.skills.length === 1 ? "skill" : "skills"}`}</span>
            {agent.status !== "working" && agent.lastActiveAt ? (
              <>
                <span aria-hidden className="text-subtle/50">·</span>
                <span className="truncate">Последняя работа: {agent.lastActiveAt}</span>
              </>
            ) : null}
            {agent.projectSlugs.length ? (
              <>
                <span aria-hidden className="text-subtle/50">·</span>
                <span className="truncate">{projectScopeLabel(agent.projectSlugs)}</span>
              </>
            ) : null}
          </div>
        </div>

        <ChevronRight className="mt-0.5 size-4 shrink-0 text-subtle/70 transition-colors group-hover:text-muted-foreground" />
      </Link>
    </li>
  )
}
