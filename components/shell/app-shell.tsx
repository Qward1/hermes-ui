"use client"

import { useState } from "react"
import { usePathname } from "next/navigation"
import { Sidebar } from "@/components/shell/sidebar"
import { TopBar } from "@/components/shell/top-bar"
import { MobileNavigation } from "@/components/shell/mobile-navigation"
import { activeNavId, navLabel } from "@/lib/navigation"

export function AppShell({ children, title }: { children: React.ReactNode; title?: string }) {
  const [collapsed, setCollapsed] = useState(false)
  const pathname = usePathname()
  const activeId = activeNavId(pathname)

  return (
    <div className="flex h-dvh overflow-hidden bg-background">
      <Sidebar
        className="hidden md:flex"
        collapsed={collapsed}
        onToggle={() => setCollapsed((value) => !value)}
        activeId={activeId}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar title={title ?? navLabel(activeId)} />
        <main className="min-w-0 flex-1 overflow-y-auto pb-20 md:pb-0">{children}</main>
      </div>

      <MobileNavigation activeId={activeId} />
    </div>
  )
}
