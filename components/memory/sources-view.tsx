"use client"

import { useMemo, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { SourceRow } from "@/components/memory/source-primitives"
import { SourceDrawer } from "@/components/memory/source-drawer"
import { ViewTabs, type MemoryView } from "@/components/memory/vault-view"
import {
  isActiveStatus,
  memorySourceEntries,
  needsAttention,
  sourceFilters,
  sourcesSummary,
  type MemorySourceEntry,
  type SourceFilter,
} from "@/lib/memory-sources-data"
import type { VaultFolder } from "@/lib/vault-data"

export function SourcesView({ onViewChange }: { onViewChange: (view: MemoryView) => void }) {
  const [sources, setSources] = useState<MemorySourceEntry[]>(memorySourceEntries)
  const [filter, setFilter] = useState<SourceFilter>("all")
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({})

  const filtered = useMemo(() => {
    if (filter === "active") return sources.filter((source) => isActiveStatus(source.status))
    if (filter === "attention") return sources.filter((source) => needsAttention(source.status))
    return sources
  }, [sources, filter])

  const selected = sources.find((source) => source.id === selectedId) ?? null

  const patch = (id: string, next: Partial<MemorySourceEntry>) =>
    setSources((current) => current.map((source) => (source.id === id ? { ...source, ...next } : source)))

  const toggle = (id: string) => {
    const source = sources.find((entry) => entry.id === id)
    if (!source || source.essential) return
    const resumed = source.kind === "sync" || source.kind === "vault" ? "synced" : "connected"
    patch(id, { status: source.status === "paused" ? resumed : "paused" })
  }

  /** Mock sync: brief "обновляется", then back to synced with a fresh activity line. */
  const syncNow = (id: string) => {
    const source = sources.find((entry) => entry.id === id)
    if (!source || source.status === "updating" || source.status === "paused") return
    patch(id, { status: "updating" })
    clearTimeout(timers.current[id])
    timers.current[id] = setTimeout(() => {
      setSources((current) =>
        current.map((entry) =>
          entry.id === id
            ? {
                ...entry,
                status: "synced",
                meta: entry.kind === "sync" ? "Последняя синхронизация: только что" : entry.meta,
                activity: [
                  { id: `sync-${Date.now()}`, at: "Только что", text: "Синхронизация завершена" },
                  ...entry.activity,
                ].slice(0, 6),
              }
            : entry,
        ),
      )
    }, 1200)
  }

  const changeFolders = (id: string, folders: VaultFolder[]) => patch(id, { folders })

  return (
    <>
      <div className="mx-auto flex w-full max-w-[1180px] flex-col gap-5 px-4 py-6 md:px-8 md:py-8">
        <header className="flex flex-col gap-1">
          <h1 className="text-[1.375rem] font-semibold tracking-tight">Память</h1>
          <p className="text-[0.8125rem] text-muted-foreground">{sourcesSummary(sources)}</p>
        </header>

        <ViewTabs active="sources" onChange={onViewChange} />

        <p className="max-w-xl text-[0.8125rem] leading-relaxed text-muted-foreground">
          Откуда Hermes получает долгосрочный контекст. Источники читаются только при необходимости — не целиком и не в
          каждом запросе.
        </p>

        <div
          className="-mx-4 flex gap-1 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:px-0"
          role="tablist"
          aria-label="Фильтр источников"
        >
          {sourceFilters.map((option) => (
            <button
              key={option.id}
              type="button"
              role="tab"
              aria-selected={filter === option.id}
              onClick={() => setFilter(option.id)}
              className={cn(
                "min-h-9 shrink-0 rounded-lg px-3 text-[0.75rem] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
                filter === option.id
                  ? "bg-accent text-foreground"
                  : "text-muted-foreground hover:bg-elevated hover:text-foreground",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>

        {filtered.length ? (
          <ul className="flex flex-col divide-y divide-border/60">
            {filtered.map((source) => (
              <SourceRow
                key={source.id}
                source={source}
                selected={selectedId === source.id}
                onSelect={() => setSelectedId(source.id)}
              />
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-center gap-2 rounded-xl bg-surface/60 px-6 py-14 text-center">
            <p className="text-[0.875rem] font-medium">Ничего не требует внимания</p>
            <p className="max-w-xs text-[0.75rem] leading-relaxed text-muted-foreground">
              Все источники подключены и синхронизированы.
            </p>
            <Button variant="ghost" size="sm" className="mt-1 h-9 px-3" onClick={() => setFilter("all")}>
              Показать все
            </Button>
          </div>
        )}

        <section className="flex flex-col gap-2 border-t border-border pt-5">
          <h2 className="text-[0.75rem] font-medium text-subtle">Что попадает в долгосрочную память</h2>
          <p className="max-w-xl text-[0.75rem] leading-relaxed text-muted-foreground">
            Markdown, текстовые документы, заметки и проектные файлы. Из разговоров сохраняются только важные выводы —
            решения, факты и договорённости.
          </p>
        </section>
      </div>

      <SourceDrawer
        source={selected}
        onClose={() => setSelectedId(null)}
        onToggle={toggle}
        onSyncNow={syncNow}
        onFoldersChange={changeFolders}
      />
    </>
  )
}
