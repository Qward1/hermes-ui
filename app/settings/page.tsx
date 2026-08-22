import { AppShell } from "@/components/shell/app-shell"
import { SettingsPage } from "@/components/settings/settings-page"

export default function Page() {
  return (
    <AppShell title="Настройки">
      <SettingsPage />
    </AppShell>
  )
}
