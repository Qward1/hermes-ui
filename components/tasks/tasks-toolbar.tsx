"use client"

import { Search, SlidersHorizontal, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { taskStatuses, executors, type TaskStatus } from "@/lib/tasks-data"
import { priorityLabel, type Priority } from "@/lib/mock-data"
import { projects } from "@/lib/projects-data"

export type TaskView = "list" | "board" | "pipeline" | "all"

export type TaskFilters = {
  project: string
  status: TaskStatus | "all"
  executor: string
  priority: Priority | "all"
}

export const emptyFilters: TaskFilters = {
  project: "all",
  status: "all",
  executor: "all",
  priority: "all",
}

const views: { id: TaskView; label: string }[] = [
  { id: "list", label: "Мои" },
  { id: "board", label: "Доска" },
  { id: "pipeline", label: "Agent Pipeline" },
  { id: "all", label: "Все" },
]

/** Compact native select styled to match the existing controls. */
function FilterSelect({
  label,
  value,
  onChange,
  options,
  active,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  options: { value: string; label: string }[]
  active: boolean
}) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className={cn(
        "h-8 shrink-0 rounded-lg px-2 text-[0.8125rem] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
        active
          ? "bg-brand-muted font-medium text-brand"
          : "bg-surface text-muted-foreground hover:bg-elevated hover:text-foreground",
      )}
    >
      <option value="all">{label}</option>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  )
}

export function TasksToolbar({
  query,
  onQueryChange,
  view,
  onViewChange,
  filters,
  onFiltersChange,
  filtersOpen,
  onFiltersOpenChange,
}: {
  query: string
  onQueryChange: (value: string) => void
  view: TaskView
  onViewChange: (view: TaskView) => void
  filters: TaskFilters
  onFiltersChange: (filters: TaskFilters) => void
  filtersOpen: boolean
  onFiltersOpenChange: (open: boolean) => void
}) {
  const activeCount = Object.values(filters).filter((value) => value !== "all").length

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-2">
        {/* View switcher — one visual system shared by list and board. */}
        <div
          role="tablist"
          aria-label="Вид задач"
          className="flex shrink-0 items-center gap-1 self-start rounded-lg bg-surface p-0.5"
        >
          {views.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={view === item.id}
              onClick={() => onViewChange(item.id)}
              className={cn(
                "h-7 rounded-[7px] px-2.5 text-[0.8125rem] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
                view === item.id
                  ? "bg-elevated font-medium text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex min-w-0 flex-1 items-center gap-2">
          <label className="relative flex min-w-0 flex-1 items-center">
            <Search aria-hidden className="pointer-events-none absolute left-2.5 size-3.5 text-subtle" />
            <span className="sr-only">Поиск задач</span>
            <input
              type="search"
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder="Поиск задач"
              className="h-8 w-full rounded-lg bg-surface pl-8 pr-2.5 text-[0.8125rem] text-foreground transition-colors outline-none placeholder:text-subtle hover:bg-elevated focus-visible:ring-2 focus-visible:ring-ring/60 [&::-webkit-search-cancel-button]:hidden"
            />
          </label>

          <button
            type="button"
            aria-expanded={filtersOpen}
            onClick={() => onFiltersOpenChange(!filtersOpen)}
            className={cn(
              "flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-[0.8125rem] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
              filtersOpen || activeCount > 0
                ? "bg-brand-muted font-medium text-brand"
                : "bg-surface text-muted-foreground hover:bg-elevated hover:text-foreground",
            )}
          >
            <SlidersHorizontal className="size-3.5" />
            Фильтры
            {activeCount > 0 ? <span className="tabular-nums">{activeCount}</span> : null}
          </button>
        </div>
      </div>

      {filtersOpen ? (
        <div className="-mx-1 flex items-center gap-1.5 overflow-x-auto px-1 pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <FilterSelect
            label="Проект"
            value={filters.project}
            active={filters.project !== "all"}
            onChange={(value) => onFiltersChange({ ...filters, project: value })}
            options={projects.map((project) => ({ value: project.slug, label: project.name }))}
          />
          <FilterSelect
            label="Статус"
            value={filters.status}
            active={filters.status !== "all"}
            onChange={(value) => onFiltersChange({ ...filters, status: value as TaskFilters["status"] })}
            options={taskStatuses.map((status) => ({ value: status.id, label: status.label }))}
          />
          <FilterSelect
            label="Исполнитель"
            value={filters.executor}
            active={filters.executor !== "all"}
            onChange={(value) => onFiltersChange({ ...filters, executor: value })}
            options={executors.map((executor) => ({ value: executor.id, label: executor.name }))}
          />
          <FilterSelect
            label="Приоритет"
            value={filters.priority}
            active={filters.priority !== "all"}
            onChange={(value) => onFiltersChange({ ...filters, priority: value as TaskFilters["priority"] })}
            options={(["high", "medium", "low"] as Priority[]).map((priority) => ({
              value: priority,
              label: priorityLabel[priority],
            }))}
          />

          {activeCount > 0 ? (
            <button
              type="button"
              onClick={() => onFiltersChange(emptyFilters)}
              className="flex h-8 shrink-0 items-center gap-1 rounded-lg px-2 text-[0.8125rem] text-subtle transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60"
            >
              <X className="size-3.5" />
              Сбросить
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
