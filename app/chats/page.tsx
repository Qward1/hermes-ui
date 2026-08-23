import type { Metadata } from "next"
import { AppShell } from "@/components/shell/app-shell"
import { ChatsPage } from "@/components/chats/chats-page"

export const metadata: Metadata = {
  title: "Чаты — Hermes",
  description: "Рабочие разговоры Hermes, связанные с проектами, задачами и агентами.",
}

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ conversation?: string }>
}) {
  const { conversation } = await searchParams

  return (
    <AppShell>
      <ChatsPage linkedConversationId={conversation} />
    </AppShell>
  )
}
