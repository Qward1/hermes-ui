import { ActiveAgentWork } from "@/components/work/active-agent-work"
import { ProjectFocus } from "@/components/projects/detail/project-focus"
import { ProjectAttention } from "@/components/projects/detail/project-attention"
import { ProjectNextActions } from "@/components/projects/detail/project-next-actions"
import { ProjectActivity } from "@/components/projects/detail/project-activity"
import { ProjectDecisions } from "@/components/projects/detail/project-decisions"
import { ProjectMeta } from "@/components/projects/detail/project-meta"
import type { ProjectDetail } from "@/lib/projects-data"

export function ProjectOverview({ project }: { project: ProjectDetail }) {
  return (
    <div className="grid grid-cols-1 gap-9 lg:grid-cols-[minmax(0,1fr)_260px] lg:gap-10 xl:gap-12">
      <div className="flex min-w-0 flex-col gap-8">
        <ProjectFocus project={project} />

        {/* Live agent state sits high so it is visible without scrolling on mobile. */}
        <ActiveAgentWork items={project.activeWork} showProject={false} />

        <ProjectAttention rows={project.attentionRows} />
        <ProjectNextActions actions={project.nextActions} />
        <ProjectActivity events={project.activity} />
      </div>

      <div className="flex min-w-0 flex-col gap-9">
        <ProjectMeta project={project} />
        <ProjectDecisions decisions={project.decisions} />
      </div>
    </div>
  )
}
