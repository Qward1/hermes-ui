import { AppShell } from "@/components/shell/app-shell"
import { TodayPage } from "@/components/today/today-page"

export default function Home() {
  return (
    <AppShell>
      <TodayPage />
    </AppShell>
  )
}
