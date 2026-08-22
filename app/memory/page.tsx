import { AppShell } from "@/components/shell/app-shell"
import { MemoryPage } from "@/components/memory/memory-page"

export default function Page() {
  return (
    <AppShell title="Память">
      <MemoryPage />
    </AppShell>
  )
}
