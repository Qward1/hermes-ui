import { Panel, RowList } from "@/components/ui/section"
import { ProjectListItem } from "@/components/projects/project-list-item"
import type { ProjectSummary } from "@/lib/projects-data"

export function ProjectList({ projects }: { projects: ProjectSummary[] }) {
  if (projects.length === 0) {
    return (
      <Panel className="px-4 py-10">
        <p className="text-center text-[0.8125rem] text-muted-foreground">Ничего не найдено</p>
        <p className="mt-1 text-center text-xs text-subtle">Измените запрос или снимите фильтр</p>
      </Panel>
    )
  }

  return (
    <Panel className="py-1">
      <RowList>
        {projects.map((project) => (
          <ProjectListItem key={project.slug} project={project} />
        ))}
      </RowList>
    </Panel>
  )
}
