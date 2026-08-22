import { AppShell } from "@/components/shell/app-shell"
import { CodexPage } from "@/components/codex/codex-page"

export default function Page() {
  return (
    <AppShell title="Codex">
      <CodexPage />
    </AppShell>
  )
}
