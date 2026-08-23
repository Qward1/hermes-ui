import { notFound } from "next/navigation"
import { AppShell } from "@/components/shell/app-shell"
import { ProjectDetailPage } from "@/components/projects/detail/project-detail-page"
import { services } from "@/data/services"

export function generateStaticParams() {
  return services.projects.list().map((project) => ({ slug: project.slug }))
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const project = services.projects.get(slug)

  if (!project) notFound()

  return (
    <AppShell title={project.name}>
      <ProjectDetailPage project={project} />
    </AppShell>
  )
}
