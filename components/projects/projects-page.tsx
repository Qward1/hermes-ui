"use client"

import { useMemo, useState } from "react"
import { PageContainer, PageHeader } from "@/components/ui/section"
import { ProjectList } from "@/components/projects/project-list"
import { ProjectsToolbar, type ProjectFilter } from "@/components/projects/projects-toolbar"
import { projectCounts, projects } from "@/lib/projects-data"

export function ProjectsPage() {
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState<ProjectFilter>("all")

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return projects.filter((project) => {
      if (filter === "active" && project.status !== "active") return false
      if (filter === "paused" && project.status !== "paused") return false
      if (!needle) return true
      return [project.name, project.description, project.focus].some((field) =>
        field.toLowerCase().includes(needle),
      )
    })
  }, [query, filter])

  return (
    <PageContainer>
      <PageHeader
        title="Проекты"
        meta={
          <>
            <span className="tabular-nums">{projectCounts.active}</span> активных
            <span aria-hidden className="mx-1.5 text-subtle/70">
              ·
            </span>
            <span className="tabular-nums">{projectCounts.paused}</span> на паузе
          </>
        }
      />

      <ProjectsToolbar query={query} onQueryChange={setQuery} filter={filter} onFilterChange={setFilter} />

      <ProjectList projects={visible} />
    </PageContainer>
  )
}
