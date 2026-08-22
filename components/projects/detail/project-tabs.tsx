"use client"

import { cn } from "@/lib/utils"
import { projectTabs } from "@/lib/projects-data"

export type ProjectTabId = (typeof projectTabs)[number]["id"]

export function ProjectTabs({
  active,
  onChange,
}: {
  active: ProjectTabId
  onChange: (id: ProjectTabId) => void
}) {
  return (
    <div
      role="tablist"
      aria-label="Разделы проекта"
      className="-mx-3 flex items-center gap-1 overflow-x-auto px-3 [scrollbar-width:none] md:mx-0 md:px-0 [&::-webkit-scrollbar]:hidden"
    >
      {projectTabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={active === tab.id}
          onClick={() => onChange(tab.id)}
          className={cn(
            "h-8 shrink-0 rounded-lg px-2.5 text-[0.8125rem] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
            active === tab.id
              ? "bg-accent font-medium text-foreground"
              : "text-muted-foreground hover:bg-accent/50 hover:text-foreground",
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}
