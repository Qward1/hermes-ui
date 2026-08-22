import { AppShell } from "@/components/shell/app-shell"
import { SkillsPage } from "@/components/skills/skills-page"

export default function Page() {
  return (
    <AppShell title="Навыки">
      <SkillsPage />
    </AppShell>
  )
}
