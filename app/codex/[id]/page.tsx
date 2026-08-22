import { notFound } from "next/navigation"
import { AppShell } from "@/components/shell/app-shell"
import { CodexJobPage } from "@/components/codex/codex-job-page"
import { codexJobs, getCodexJob } from "@/lib/codex-data"

export function generateStaticParams() {
  return codexJobs.map((job) => ({ id: job.id }))
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const job = getCodexJob(id)

  if (!job) notFound()

  return (
    <AppShell title="Codex">
      <CodexJobPage job={job} />
    </AppShell>
  )
}
