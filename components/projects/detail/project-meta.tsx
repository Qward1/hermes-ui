import { ProjectStatus } from "@/components/projects/project-status"
import { Section } from "@/components/ui/section"
import type { ProjectDetail } from "@/lib/projects-data"

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 px-3 py-1.5">
      <dt className="shrink-0 text-[0.6875rem] text-subtle">{label}</dt>
      <dd className="min-w-0 truncate text-right text-[0.8125rem] text-foreground">{children}</dd>
    </div>
  )
}

export function ProjectMeta({ project }: { project: ProjectDetail }) {
  return (
    <Section title="Проект">
      <dl className="flex flex-col">
        <Row label="Статус">
          <ProjectStatus status={project.status} className="text-[0.8125rem] text-foreground" />
        </Row>
        <Row label="Открытые задачи">
          <span className="tabular-nums">{project.openTasks}</span>
        </Row>
        <Row label="Ответственный">{project.owner}</Row>
        <Row label="Агенты">{project.agents}</Row>
        {project.repo ? (
          <Row label="Репозиторий">
            <button
              type="button"
              className="rounded text-[0.8125rem] text-brand transition-opacity outline-none hover:opacity-80 focus-visible:ring-2 focus-visible:ring-ring/60"
            >
              {project.repo}
            </button>
          </Row>
        ) : null}
        <Row label="Последнее изменение">{project.lastActivity}</Row>
      </dl>
    </Section>
  )
}
