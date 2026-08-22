"use client"

import { Plus, Search } from "lucide-react"
import { cn } from "@/lib/utils"

export type ProjectFilter = "all" | "active" | "paused"

const filters: { id: ProjectFilter; label: string }[] = [
  { id: "all", label: "Все" },
  { id: "active", label: "Активные" },
  { id: "paused", label: "На паузе" },
]

export function ProjectsToolbar({
  query,
  onQueryChange,
  filter,
  onFilterChange,
}: {
  query: string
  onQueryChange: (value: string) => void
  filter: ProjectFilter
  onFilterChange: (value: ProjectFilter) => void
}) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <div className="relative min-w-0 flex-1 sm:max-w-[280px]">
        <Search aria-hidden className="pointer-events-none absolute top-2.5 left-2.5 size-3.5 text-subtle" />
        <input
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Поиск проектов"
          aria-label="Поиск проектов"
          className="h-9 w-full rounded-lg bg-surface pr-2.5 pl-8 text-[0.8125rem] text-foreground transition-colors outline-none placeholder:text-subtle hover:bg-elevated focus-visible:ring-2 focus-visible:ring-ring/60"
        />
      </div>

      <div
        role="group"
        aria-label="Фильтр проектов"
        className="flex shrink-0 items-center gap-0.5 rounded-lg bg-surface p-0.5"
      >
        {filters.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onFilterChange(item.id)}
            aria-pressed={filter === item.id}
            className={cn(
              "h-8 rounded-[7px] px-2.5 text-[0.8125rem] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
              filter === item.id
                ? "bg-elevated font-medium text-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <button
        type="button"
        className="flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-brand-muted px-3 text-[0.8125rem] font-medium text-brand transition-colors outline-none hover:bg-brand/20 focus-visible:ring-2 focus-visible:ring-ring/60 sm:ml-auto"
      >
        <Plus className="size-3.5" />
        Проект
      </button>
    </div>
  )
}
