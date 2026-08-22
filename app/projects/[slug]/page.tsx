import { notFound } from "next/navigation"
import { AppShell } from "@/components/shell/app-shell"
import { ProjectDetailPage } from "@/components/projects/detail/project-detail-page"
import { getProject, projects } from "@/lib/projects-data"

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }))
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const project = getProject(slug)

  if (!project) notFound()

  return (
    <AppShell title={project.name}>
      <ProjectDetailPage project={project} />
    </AppShell>
  )
}
