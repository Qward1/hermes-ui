import type { Metadata } from "next"
import { AppShell } from "@/components/shell/app-shell"
import { TasksPage } from "@/components/tasks/tasks-page"

export const metadata: Metadata = {
  title: "Задачи — Hermes",
  description: "Список и доска задач: сроки, приоритеты, исполнители и работа агентов.",
}

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ task?: string }>
}) {
  const { task } = await searchParams

  return (
    <AppShell>
      <TasksPage linkedTaskId={task} />
    </AppShell>
  )
}
