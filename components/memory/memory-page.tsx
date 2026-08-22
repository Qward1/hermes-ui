"use client"

import { useMemo, useState } from "react"
import { Plus, Search, SlidersHorizontal, Sparkles, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { MemoryRow } from "@/components/memory/memory-primitives"
import { MemoryDrawer } from "@/components/memory/memory-drawer"
import { AskMemory } from "@/components/memory/ask-memory"
import { VaultView, ViewTabs, type MemoryView } from "@/components/memory/vault-view"
import { SourcesView } from "@/components/memory/sources-view"
import {
  bucketAge,
  memories as initialMemories,
  memoryBucketLabel,
  memoryBuckets,
  memoryDateFilters,
  memoryProjects,
  memorySourceLabel,
  memorySources,
  memoryTypeFilters,
  projectsLabel,
  recordsLabel,
  type MemoryBucket,
  type MemoryItem,
  type MemorySource,
  type MemoryType,
} from "@/lib/memory-data"
import { projects } from "@/lib/projects-data"

type TypeFilter = MemoryType | "all"

function CreateDialog({ open, onClose, onCreate }: { open: boolean; onClose: () => void; onCreate: (item: MemoryItem) => void }) {
  const [type, setType] = useState<MemoryType>("note")
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [projectSlug, setProjectSlug] = useState("")

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <button type="button" aria-label="Закрыть" className="absolute inset-0 bg-background/80" onClick={onClose} />
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-memory-title"
        className="relative flex w-full flex-col gap-4 rounded-t-2xl border border-border bg-elevated p-4 shadow-2xl sm:max-w-md sm:rounded-xl sm:p-5"
      >
        <div className="flex items-start justify-between gap-3">
          <h2 id="create-memory-title" className="text-[0.9375rem] font-semibold">
            Добавить в память
          </h2>
          <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label="Закрыть">
            <X />
          </Button>
        </div>

        <form
          className="flex flex-col gap-3.5"
          onSubmit={(event) => {
            event.preventDefault()
            const project = projects.find((entry) => entry.slug === projectSlug)
            onCreate({
              id: `manual-${Date.now()}`,
              type,
              title: title.trim(),
              content: content.trim(),
              projectSlug: project?.slug,
              projectName: project?.name,
              source: "manual",
              bucket: "today",
              occurredAt: "Сегодня",
              retentionReason: "Явно сохранено пользователем.",
            })
            setTitle("")
            setContent("")
          }}
        >
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1.5 text-[0.6875rem] text-subtle">
              Тип
              <select
                value={type}
                onChange={(event) => setType(event.target.value as MemoryType)}
                className="h-9 rounded-lg border border-input bg-surface px-2 text-[0.8125rem] text-foreground"
              >
                {memoryTypeFilters
                  .filter((option) => option.id !== "all")
                  .map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label}
                    </option>
                  ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5 text-[0.6875rem] text-subtle">
              Проект
              <select
                value={projectSlug}
                onChange={(event) => setProjectSlug(event.target.value)}
                className="h-9 rounded-lg border border-input bg-surface px-2 text-[0.8125rem] text-foreground"
              >
                <option value="">Без проекта</option>
                {projects.map((project) => (
                  <option key={project.slug} value={project.slug}>
                    {project.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="flex flex-col gap-1.5 text-[0.6875rem] text-subtle">
            Название
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              required
              placeholder="Коротко о записи"
              className="h-9 rounded-lg border border-input bg-surface px-2.5 text-[0.8125rem] text-foreground placeholder:text-subtle"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-[0.6875rem] text-subtle">
            Содержание
            <textarea
              value={content}
              onChange={(event) => setContent(event.target.value)}
              rows={4}
              placeholder="Что нужно запомнить?"
              className="resize-none rounded-lg border border-input bg-surface px-2.5 py-2 text-[0.8125rem] leading-relaxed text-foreground placeholder:text-subtle"
            />
          </label>

          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="ghost" size="sm" onClick={onClose}>
              Отмена
            </Button>
            <Button type="submit" size="sm" disabled={!title.trim()}>
              Сохранить
            </Button>
          </div>
        </form>
      </section>
    </div>
  )
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
  className,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  options: { value: string; label: string }[]
  className?: string
}) {
  return (
    <label className={cn("flex min-w-0 flex-col gap-1 text-[0.6875rem] text-subtle sm:flex-row sm:items-center sm:gap-2", className)}>
      <span className="shrink-0">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-9 min-w-0 rounded-lg border border-input bg-surface px-2 text-[0.75rem] text-foreground transition-colors hover:bg-elevated sm:h-8"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  )
}

export function MemoryPage() {
  const [view, setView] = useState<MemoryView>("records")
  const [items, setItems] = useState<MemoryItem[]>(initialMemories)
  const [query, setQuery] = useState("")
  const [type, setType] = useState<TypeFilter>("all")
  const [project, setProject] = useState("all")
  const [date, setDate] = useState("all")
  const [source, setSource] = useState("all")
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [askOpen, setAskOpen] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)
  const [filtersOpen, setFiltersOpen] = useState(false)
  /** Ids pinned by an "ask memory" answer, cleared by the user. */
  const [answerIds, setAnswerIds] = useState<string[] | null>(null)

  const projectOptions = useMemo(() => memoryProjects(items), [items])
  const sourceOptions = useMemo(() => memorySources(items), [items])

  const filtered = useMemo(() => {
    const words = query.trim().toLowerCase()
    const maxAge = memoryDateFilters.find((option) => option.id === date)?.maxAge ?? Number.POSITIVE_INFINITY

    return items.filter((item) => {
      if (answerIds && !answerIds.includes(item.id)) return false
      if (type !== "all" && item.type !== type) return false
      if (project !== "all" && item.projectSlug !== project) return false
      if (source !== "all" && item.source !== source) return false
      if (bucketAge[item.bucket] > maxAge) return false
      if (!words) return true
      const haystack = `${item.title} ${item.content} ${item.projectName ?? ""} ${memorySourceLabel[item.source]} ${item.sourceLabel ?? ""}`
      return haystack.toLowerCase().includes(words)
    })
  }, [items, query, type, project, source, date, answerIds])

  const grouped = useMemo(() => {
    const flat = Boolean(query.trim()) || answerIds !== null
    if (flat) return [{ bucket: null as MemoryBucket | null, items: filtered }]
    return memoryBuckets
      .map((bucket) => ({ bucket, items: filtered.filter((item) => item.bucket === bucket) }))
      .filter((group) => group.items.length > 0)
  }, [filtered, query, answerIds])

  const selected = items.find((item) => item.id === selectedId) ?? null
  const activeFilters = [type !== "all", project !== "all", date !== "all", source !== "all"].filter(Boolean).length

  const resetFilters = () => {
    setType("all")
    setProject("all")
    setDate("all")
    setSource("all")
    setAnswerIds(null)
  }

  const filterControls = (
    <>
      <FilterSelect
        label="Проект"
        value={project}
        onChange={setProject}
        options={[{ value: "all", label: "Все" }, ...projectOptions.map((entry) => ({ value: entry.slug, label: entry.name }))]}
      />
      <FilterSelect
        label="Дата"
        value={date}
        onChange={setDate}
        options={memoryDateFilters.map((option) => ({ value: option.id, label: option.label }))}
      />
      <FilterSelect
        label="Источник"
        value={source}
        onChange={setSource}
        options={[
          { value: "all", label: "Все" },
          ...sourceOptions.map((entry: MemorySource) => ({ value: entry, label: memorySourceLabel[entry] })),
        ]}
      />
    </>
  )

  if (view === "vault") return <VaultView onViewChange={setView} />
  if (view === "sources") return <SourcesView onViewChange={setView} />

  return (
    <>
      <div className="mx-auto flex w-full max-w-[1180px] flex-col gap-5 px-4 py-6 md:px-8 md:py-8">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-col gap-1">
            <h1 className="text-[1.375rem] font-semibold tracking-tight">Память</h1>
            <p className="text-[0.8125rem] text-muted-foreground">
              {recordsLabel(items.length)} · {projectsLabel(projectOptions.length)}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setAskOpen(true)}>
              <Sparkles />
              Спросить память
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setCreateOpen(true)}>
              <Plus />
              Запись
            </Button>
          </div>
        </header>

        <ViewTabs active="records" onChange={setView} />

        <div className="flex flex-col gap-3">
          <div className="flex gap-2">
            <label className="relative min-w-0 flex-1">
              <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-subtle" aria-hidden />
              <span className="sr-only">Поиск в памяти</span>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Найти решение, событие, заметку..."
                className="h-10 w-full rounded-lg border border-input bg-surface pr-3 pl-9 text-[0.8125rem] text-foreground placeholder:text-subtle"
              />
            </label>
            <Button
              variant="outline"
              size="sm"
              className="h-10 shrink-0 md:hidden"
              onClick={() => setFiltersOpen(true)}
              aria-label="Фильтры"
            >
              <SlidersHorizontal />
              {activeFilters ? activeFilters : null}
            </Button>
          </div>

          <div className="-mx-4 flex gap-1 overflow-x-auto border-b border-border px-4 [scrollbar-width:none] md:mx-0 md:px-0" role="tablist" aria-label="Тип записи">
            {memoryTypeFilters.map((option) => (
              <button
                key={option.id}
                type="button"
                role="tab"
                aria-selected={type === option.id}
                onClick={() => setType(option.id)}
                className={cn(
                  "shrink-0 border-b-2 px-2.5 py-2 text-[0.75rem] transition-colors",
                  type === option.id ? "border-brand text-foreground" : "border-transparent text-muted-foreground hover:text-foreground",
                )}
              >
                {option.label}
              </button>
            ))}
          </div>

          <div className="hidden flex-wrap items-center gap-x-5 gap-y-2 md:flex">{filterControls}</div>

          {answerIds ? (
            <div className="flex items-center justify-between gap-3 rounded-lg bg-brand-muted px-3 py-2">
              <p className="text-[0.75rem] text-brand">Записи из ответа памяти · {answerIds.length}</p>
              <button type="button" onClick={() => setAnswerIds(null)} className="text-[0.75rem] text-brand hover:underline">
                Показать все
              </button>
            </div>
          ) : null}
        </div>

        {filtered.length ? (
          <div className="flex flex-col gap-6">
            {grouped.map((group) => (
              <section key={group.bucket ?? "results"} className="flex flex-col gap-1.5">
                <div className="flex items-baseline justify-between gap-2 px-2.5">
                  <h2 className="text-[0.75rem] font-medium text-subtle">
                    {group.bucket ? memoryBucketLabel[group.bucket] : "Результаты"}
                  </h2>
                  <span className="text-[0.6875rem] text-subtle tabular-nums">{group.items.length}</span>
                </div>
                <ul className="flex flex-col divide-y divide-border/60">
                  {group.items.map((item) => (
                    <MemoryRow key={item.id} item={item} selected={selectedId === item.id} onSelect={() => setSelectedId(item.id)} />
                  ))}
                </ul>
              </section>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 rounded-xl bg-surface/60 px-6 py-14 text-center">
            <p className="text-[0.875rem] font-medium">Ничего не найдено</p>
            <p className="max-w-xs text-[0.75rem] leading-relaxed text-muted-foreground">
              Попробуйте изменить фильтры или спросить Hermes иначе.
            </p>
            <Button variant="ghost" size="sm" className="mt-1" onClick={resetFilters}>
              Сбросить фильтры
            </Button>
          </div>
        )}
      </div>

      {filtersOpen ? (
        <div className="fixed inset-0 z-50 flex items-end md:hidden">
          <button type="button" aria-label="Закрыть фильтры" className="absolute inset-0 bg-background/80" onClick={() => setFiltersOpen(false)} />
          <section role="dialog" aria-modal="true" aria-label="Фильтры памяти" className="relative flex w-full flex-col gap-5 rounded-t-2xl border-t border-border bg-elevated p-4 pb-8">
            <div className="flex items-center justify-between">
              <h2 className="text-[0.9375rem] font-semibold">Фильтры</h2>
              <Button variant="ghost" size="icon-sm" onClick={() => setFiltersOpen(false)} aria-label="Закрыть">
                <X />
              </Button>
            </div>
            <div className="flex flex-col gap-4">{filterControls}</div>
            <div className="flex justify-between gap-2">
              <Button variant="ghost" size="sm" onClick={resetFilters}>
                Сбросить
              </Button>
              <Button size="sm" onClick={() => setFiltersOpen(false)}>
                Показать {filtered.length}
              </Button>
            </div>
          </section>
        </div>
      ) : null}

      <MemoryDrawer
        item={selected}
        onClose={() => setSelectedId(null)}
        onSave={(id, patch) => setItems((current) => current.map((item) => (item.id === id ? { ...item, ...patch } : item)))}
        onForget={(id) => {
          setItems((current) => current.filter((item) => item.id !== id))
          setSelectedId(null)
        }}
      />

      <AskMemory
        open={askOpen}
        onClose={() => setAskOpen(false)}
        pool={items}
        onShowRecords={(ids) => {
          setAnswerIds(ids)
          setQuery("")
          setType("all")
          setAskOpen(false)
        }}
        onOpenMemory={(id) => {
          setSelectedId(id)
          setAskOpen(false)
        }}
      />

      <CreateDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreate={(item) => {
          setItems((current) => [item, ...current])
          setCreateOpen(false)
          setSelectedId(item.id)
        }}
      />
    </>
  )
}
