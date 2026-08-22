import { AppShell } from "@/components/shell/app-shell"
import { SystemPage } from "@/components/system/system-page"

export default function Page() {
  return (
    <AppShell title="Система">
      <SystemPage />
    </AppShell>
  )
}
