import Link from "next/link"
import { cn } from "@/lib/utils"
import { ProjectStatus } from "@/components/projects/project-status"
import type { ProjectSummary } from "@/lib/projects-data"

/** Meta parts joined by a middle dot, so the row stays one scannable line. */
function MetaLine({ project }: { project: ProjectSummary }) {
  const parts: React.ReactNode[] = []

  if (project.openTasks > 0) {
    parts.push(
      <span key="tasks" className="text-muted-foreground">
        <span className="tabular-nums">{project.openTasks}</span>
        <span className="hidden sm:inline"> открытых задач</span>
        <span className="sm:hidden"> задач</span>
      </span>,
    )
  } else {
    parts.push(
      <span key="tasks" className="text-subtle">
        Нет активных задач
      </span>,
    )
  }

  if (project.overdue) {
    parts.push(
      <span key="overdue" className="font-medium text-danger">
        <span className="tabular-nums">{project.overdue}</span> просрочена
      </span>,
    )
  }

  if (project.attention) {
    parts.push(
      <span key="attention" className="text-warning">
        <span className="tabular-nums">{project.attention}</span> требует внимания
      </span>,
    )
  }

  if (project.agent) {
    parts.push(
      <span key="agent" className="flex items-center gap-1.5 font-medium text-brand">
        <span aria-hidden className="size-1.5 rounded-full bg-brand" />
        {project.agent.agent} {project.agent.note}
      </span>,
    )
  }

  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.6875rem] leading-4">
      {parts.map((part, index) => (
        <span key={index} className="flex items-center gap-2">
          {index > 0 ? (
            <span aria-hidden className="text-subtle/60">
              ·
            </span>
          ) : null}
          {part}
        </span>
      ))}
    </p>
  )
}

export function ProjectListItem({ project }: { project: ProjectSummary }) {
  const paused = project.status === "paused"

  return (
    <li>
      <Link
        href={`/projects/${project.slug}`}
        className={cn(
          "group flex flex-col gap-2 rounded-xl px-3.5 py-3 transition-colors outline-none",
          "hover:bg-elevated/70 focus-visible:ring-2 focus-visible:ring-ring/60",
          paused && "opacity-75 hover:opacity-100",
        )}
      >
        <div className="flex min-w-0 items-baseline gap-3">
          <h3 className="min-w-0 truncate text-sm font-semibold tracking-tight text-foreground">{project.name}</h3>
          <ProjectStatus status={project.status} />
          <span className="ml-auto hidden shrink-0 text-[0.6875rem] whitespace-nowrap text-subtle md:inline">
            {project.lastActivity}
          </span>
        </div>

        {/* Description is context; on narrow screens the focus line matters more. */}
        <p className="hidden truncate text-xs text-muted-foreground sm:block">{project.description}</p>

        <p className="min-w-0 text-[0.8125rem] leading-snug text-foreground/85">
          <span className="text-subtle">Фокус: </span>
          {project.focus}
        </p>

        <MetaLine project={project} />
      </Link>
    </li>
  )
}
