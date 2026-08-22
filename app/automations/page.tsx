import { AppShell } from "@/components/shell/app-shell"
import { AutomationsPage } from "@/components/automations/automations-page"

export default function Page() {
  return (
    <AppShell title="Автоматизации">
      <AutomationsPage />
    </AppShell>
  )
}
