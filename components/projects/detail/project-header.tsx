import Link from "next/link"
import { ChevronLeft, MoreHorizontal, Plus, Sparkles } from "lucide-react"
import { ProjectStatus } from "@/components/projects/project-status"
import type { ProjectDetail } from "@/lib/projects-data"

export function ProjectHeader({ project }: { project: ProjectDetail }) {
  return (
    <header className="flex flex-col gap-3">
      <Link
        href="/projects"
        className="-ml-1 inline-flex w-fit items-center gap-1 rounded-md px-1 py-0.5 text-[0.6875rem] text-subtle transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60"
      >
        <ChevronLeft className="size-3" />
        Проекты
      </Link>

      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between md:gap-6">
        <div className="min-w-0 flex-col">
          <h1 className="text-[1.375rem] leading-tight font-semibold tracking-tight text-balance">{project.name}</h1>
          <p className="mt-1 text-[0.8125rem] text-muted-foreground">{project.description}</p>
          <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.6875rem]">
            <ProjectStatus status={project.status} />
            <span aria-hidden className="text-subtle/60">
              ·
            </span>
            <span className="text-subtle">Последнее изменение {project.lastActivity}</span>
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            className="flex h-8 items-center gap-1.5 rounded-lg bg-brand-muted px-2.5 text-[0.8125rem] font-medium text-brand transition-colors outline-none hover:bg-brand/20 focus-visible:ring-2 focus-visible:ring-ring/60"
          >
            <Sparkles className="size-3.5" />
            Спросить Hermes
          </button>
          <button
            type="button"
            className="flex h-8 items-center gap-1.5 rounded-lg bg-surface px-2.5 text-[0.8125rem] text-muted-foreground transition-colors outline-none hover:bg-elevated hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60"
          >
            <Plus className="size-3.5" />
            Задача
          </button>
          <button
            type="button"
            aria-label="Другие действия"
            className="grid size-8 shrink-0 place-items-center rounded-lg text-subtle transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60"
          >
            <MoreHorizontal className="size-4" />
          </button>
        </div>
      </div>
    </header>
  )
}
