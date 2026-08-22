"use client"

import { useMemo, useState } from "react"
import { Plus, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { AgentRow } from "@/components/agents/agent-primitives"
import { AgentForm } from "@/components/agents/agent-form"
import { useAgents } from "@/components/agents/agents-store"
import { countsLabel } from "@/lib/agents-data"

const views = [
  { id: "all", label: "Все" },
  { id: "working", label: "Работают" },
  { id: "idle", label: "Свободны" },
] as const

type View = (typeof views)[number]["id"]

export function AgentsPage() {
  const { agents, save } = useAgents()
  const [view, setView] = useState<View>("all")
  const [query, setQuery] = useState("")
  const [createOpen, setCreateOpen] = useState(false)

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    return agents.filter((agent) => {
      if (view === "working" && agent.status !== "working") return false
      if (view === "idle" && agent.status !== "idle") return false
      if (!term) return true
      return [agent.name, agent.role, agent.model, ...agent.skills, ...agent.tools]
        .join(" ")
        .toLowerCase()
        .includes(term)
    })
  }, [agents, view, query])

  // Disabled agents sink to the bottom so the working ones read first.
  const ordered = useMemo(() => {
    const weight = { working: 0, idle: 1, disabled: 2 } as const
    return [...filtered].sort((a, b) => weight[a.status] - weight[b.status])
  }, [filtered])

  return (
    <>
      <div className="mx-auto flex w-full max-w-[1180px] flex-col gap-5 px-4 py-6 md:px-8 md:py-8">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-col gap-1">
            <h1 className="text-[1.375rem] font-semibold tracking-tight">Агенты</h1>
            <p className="text-[0.8125rem] text-muted-foreground">{countsLabel(agents)}</p>
          </div>
          <Button size="sm" onClick={() => setCreateOpen(true)}>
            <Plus />
            Агент
          </Button>
        </header>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div
            className="flex shrink-0 gap-1 rounded-lg bg-surface p-0.5"
            role="tablist"
            aria-label="Состояние агентов"
          >
            {views.map((option) => (
              <button
                key={option.id}
                type="button"
                role="tab"
                aria-selected={view === option.id}
                onClick={() => setView(option.id)}
                className={cn(
                  "rounded-md px-3 py-1.5 text-[0.75rem] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
                  view === option.id
                    ? "bg-elevated font-medium text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {option.label}
              </button>
            ))}
          </div>

          <label className="relative flex min-w-0 flex-1 items-center">
            <Search className="pointer-events-none absolute left-2.5 size-3.5 text-subtle" aria-hidden />
            <span className="sr-only">Поиск агентов</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Поиск агентов"
              className="h-9 w-full rounded-lg border border-input bg-surface pl-8 pr-2.5 text-[0.8125rem] text-foreground outline-none placeholder:text-subtle focus-visible:ring-2 focus-visible:ring-ring/60"
            />
          </label>
        </div>

        <p className="text-[0.6875rem] leading-relaxed text-subtle">
          Hermes подключает агентов сам, когда работа этого требует. Задачу можно передать и вручную.
        </p>

        {ordered.length ? (
          <ul className="flex flex-col divide-y divide-border/60">
            {ordered.map((agent) => (
              <AgentRow key={agent.id} agent={agent} />
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-center gap-2 rounded-xl bg-surface/60 px-6 py-14 text-center">
            <p className="text-[0.875rem] font-medium">Никого не нашлось</p>
            <p className="max-w-xs text-[0.75rem] leading-relaxed text-muted-foreground">
              Попробуйте другой запрос или создайте нового агента.
            </p>
          </div>
        )}
      </div>

      <AgentForm
        open={createOpen}
        agent={null}
        onClose={() => setCreateOpen(false)}
        onSave={(agent) => {
          save(agent)
          setCreateOpen(false)
        }}
      />
    </>
  )
}
