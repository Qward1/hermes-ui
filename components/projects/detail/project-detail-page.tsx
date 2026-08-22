"use client"

import { useState } from "react"
import { ProjectHeader } from "@/components/projects/detail/project-header"
import { ProjectTabs, type ProjectTabId } from "@/components/projects/detail/project-tabs"
import { ProjectOverview } from "@/components/projects/detail/project-overview"
import { ProjectActivity } from "@/components/projects/detail/project-activity"
import { TabPlaceholder } from "@/components/projects/detail/tab-placeholder"
import type { ProjectDetail } from "@/lib/projects-data"

export function ProjectDetailPage({ project }: { project: ProjectDetail }) {
  const [tab, setTab] = useState<ProjectTabId>("overview")

  return (
    <div className="mx-auto w-full max-w-[1180px] px-3 py-6 md:px-7 md:py-8">
      <div className="px-2">
        <ProjectHeader project={project} />
      </div>

      <div className="mt-5 px-2">
        <ProjectTabs active={tab} onChange={setTab} />
      </div>

      <div className="mt-7">
        {tab === "overview" ? <ProjectOverview project={project} /> : null}

        {tab === "tasks" ? (
          <TabPlaceholder
            title="Задачи проекта"
            note={`Полная доска задач появится позже. Сейчас открытых задач: ${project.openTasks}.`}
          />
        ) : null}

        {tab === "activity" ? (
          <div className="max-w-[560px]">
            <ProjectActivity events={project.activity} title="Вся активность" />
          </div>
        ) : null}

        {tab === "memory" ? (
          <TabPlaceholder
            title="Память проекта"
            note="Решения, контекст и выводы Hermes будут собираться здесь после подключения Context Hub."
          />
        ) : null}

        {tab === "files" ? (
          <TabPlaceholder
            title="Файлы"
            note="Документы, выгрузки и артефакты агентов появятся здесь на следующем этапе."
          />
        ) : null}
      </div>
    </div>
  )
}
