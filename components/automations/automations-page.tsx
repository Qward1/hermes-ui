"use client"

import { useMemo, useState } from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { AutomationRow } from "@/components/automations/automation-primitives"
import { AutomationDrawer } from "@/components/automations/automation-drawer"
import { CreateAutomation } from "@/components/automations/create-automation"
import { automations as initialAutomations, countsLabel, type Automation } from "@/lib/automations-data"

const views = [
  { id: "all", label: "Все" },
  { id: "reminder", label: "Напоминания" },
  { id: "agent", label: "Регулярные" },
] as const

type View = (typeof views)[number]["id"]

const groups = [
  { id: "active", label: "Активные" },
  { id: "paused", label: "На паузе" },
  { id: "completed", label: "Выполненные" },
] as const

export function AutomationsPage() {
  const [items, setItems] = useState<Automation[]>(initialAutomations)
  const [view, setView] = useState<View>("all")
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [createOpen, setCreateOpen] = useState(false)

  const filtered = useMemo(() => {
    if (view === "all") return items
    if (view === "reminder") return items.filter((item) => item.kind === "reminder")
    return items.filter((item) => item.cadence === "recurring")
  }, [items, view])

  const grouped = useMemo(
    () =>
      groups
        .map((group) => ({ ...group, items: filtered.filter((item) => item.status === group.id) }))
        .filter((group) => group.items.length > 0),
    [filtered],
  )

  const selected = items.find((item) => item.id === selectedId) ?? null

  return (
    <>
      <div className="mx-auto flex w-full max-w-[1180px] flex-col gap-5 px-4 py-6 md:px-8 md:py-8">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-col gap-1">
            <h1 className="text-[1.375rem] font-semibold tracking-tight">Автоматизации</h1>
            <p className="text-[0.8125rem] text-muted-foreground">{countsLabel(items)}</p>
          </div>
          <Button size="sm" onClick={() => setCreateOpen(true)}>
            <Plus />
            Автоматизация
          </Button>
        </header>

        <div
          className="-mx-4 flex gap-1 overflow-x-auto border-b border-border px-4 [scrollbar-width:none] md:mx-0 md:px-0"
          role="tablist"
          aria-label="Тип автоматизации"
        >
          {views.map((option) => (
            <button
              key={option.id}
              type="button"
              role="tab"
              aria-selected={view === option.id}
              onClick={() => setView(option.id)}
              className={cn(
                "shrink-0 border-b-2 px-2.5 py-2 text-[0.75rem] transition-colors",
                view === option.id
                  ? "border-brand text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>

        {grouped.length ? (
          <div className="flex flex-col gap-6">
            {grouped.map((group) => (
              <section key={group.id} className="flex flex-col gap-1.5">
                <div className="flex items-baseline justify-between gap-2 px-2.5">
                  <h2 className="text-[0.75rem] font-medium text-subtle">{group.label}</h2>
                  <span className="text-[0.6875rem] text-subtle tabular-nums">{group.items.length}</span>
                </div>
                <ul className="flex flex-col divide-y divide-border/60">
                  {group.items.map((automation) => (
                    <AutomationRow
                      key={automation.id}
                      automation={automation}
                      selected={selectedId === automation.id}
                      onSelect={() => setSelectedId(automation.id)}
                    />
                  ))}
                </ul>
              </section>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 rounded-xl bg-surface/60 px-6 py-14 text-center">
            <p className="text-[0.875rem] font-medium">Нет активных автоматизаций</p>
            <p className="max-w-xs text-[0.75rem] leading-relaxed text-muted-foreground">
              Попросите Hermes напомнить о чём-нибудь или настроить регулярную работу.
            </p>
            <Button variant="ghost" size="sm" className="mt-1" onClick={() => setCreateOpen(true)}>
              <Plus />
              Автоматизация
            </Button>
          </div>
        )}
      </div>

      <AutomationDrawer
        automation={selected}
        onClose={() => setSelectedId(null)}
        onToggle={(id) =>
          setItems((current) =>
            current.map((item) =>
              item.id === id ? { ...item, status: item.status === "active" ? "paused" : "active" } : item,
            ),
          )
        }
        onDelete={(id) => {
          setItems((current) => current.filter((item) => item.id !== id))
          setSelectedId(null)
        }}
      />

      <CreateAutomation
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreate={(automation) => {
          setItems((current) => [automation, ...current])
          setCreateOpen(false)
          setSelectedId(automation.id)
        }}
      />
    </>
  )
}
