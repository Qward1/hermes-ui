import type { Metadata } from "next"
import { AppShell } from "@/components/shell/app-shell"
import { ChatsPage } from "@/components/chats/chats-page"

export const metadata: Metadata = {
  title: "Чаты — Hermes",
  description: "Рабочие разговоры Hermes, связанные с проектами, задачами и агентами.",
}

export default function Page() {
  return (
    <AppShell>
      <ChatsPage />
    </AppShell>
  )
}
