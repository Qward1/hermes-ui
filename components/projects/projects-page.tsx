"use client"

import { useMemo, useState } from "react"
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
    <div className="mx-auto w-full max-w-[1320px] px-3 py-6 md:px-7 md:py-8">
      <header className="flex flex-col gap-4 px-2">
        <div className="flex flex-col gap-1">
          <h1 className="text-[1.375rem] leading-tight font-semibold tracking-tight">Проекты</h1>
          <p className="text-[0.8125rem] text-muted-foreground">
            <span className="tabular-nums">{projectCounts.active}</span> активных
            <span aria-hidden className="mx-1.5 text-subtle/70">
              ·
            </span>
            <span className="tabular-nums">{projectCounts.paused}</span> на паузе
          </p>
        </div>

        <ProjectsToolbar query={query} onQueryChange={setQuery} filter={filter} onFilterChange={setFilter} />
      </header>

      <div className="mt-6">
        <ProjectList projects={visible} />
      </div>
    </div>
  )
}
