"use client"

import { useEffect, useState } from "react"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"
import { useAgents } from "@/components/agents/agents-store"
import { AgentStatusTag } from "@/components/agents/agent-primitives"

/** Manual handoff. Uses the shared Agents store — no second agent list. */
export function AssignAgentSheet({
  taskTitle,
  onClose,
  onAssign,
}: {
  taskTitle: string
  onClose: () => void
  onAssign: (agentId: string) => void
}) {
  const { agents } = useAgents()
  const selectable = agents.filter((agent) => !agent.locked && agent.status !== "disabled")
  const [selected, setSelected] = useState<string | null>(null)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onClose])

  return (
    <>
      <button
        type="button"
        aria-label="Закрыть выбор агента"
        onClick={onClose}
        className="fixed inset-0 z-[60] bg-background/70"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Передать агенту"
        className="fixed inset-x-0 bottom-0 z-[61] flex max-h-[85vh] flex-col rounded-t-2xl bg-surface md:inset-0 md:m-auto md:h-fit md:max-w-[420px] md:rounded-2xl md:border md:border-border"
      >
        <header className="flex shrink-0 items-start gap-3 px-4 pt-4 pb-3">
          <div className="min-w-0 flex-1">
            <h2 className="text-[0.9375rem] font-semibold text-foreground">Передать агенту</h2>
            <p className="mt-0.5 truncate text-[0.75rem] text-subtle">{taskTitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="grid size-9 shrink-0 place-items-center rounded-lg text-subtle transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60 md:size-8"
          >
            <X className="size-4" />
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
          <ul role="radiogroup" aria-label="Выберите агента" className="flex flex-col gap-1">
            {selectable.map((agent) => (
              <li key={agent.id}>
                <button
                  type="button"
                  role="radio"
                  aria-checked={selected === agent.id}
                  onClick={() => setSelected(agent.id)}
                  className={cn(
                    "flex w-full items-start gap-3 rounded-lg px-2.5 py-2.5 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
                    selected === agent.id ? "bg-brand-muted" : "hover:bg-elevated",
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <p
                      className={cn(
                        "text-[0.8125rem]",
                        selected === agent.id ? "font-medium text-brand" : "text-foreground",
                      )}
                    >
                      {agent.name}
                    </p>
                    <p className="mt-0.5 truncate text-[0.75rem] text-muted-foreground">{agent.role}</p>
                  </div>
                  <AgentStatusTag status={agent.status} className="mt-0.5" />
                </button>
              </li>
            ))}
          </ul>

          <p className="mt-3 px-1 text-[0.6875rem] leading-relaxed text-subtle">
            В реальной системе Hermes может выбрать агента сам — это ручное вмешательство.
          </p>
        </div>

        <footer className="flex shrink-0 items-center gap-2 border-t border-border px-4 py-3">
          <button
            type="button"
            disabled={!selected}
            onClick={() => {
              if (selected) onAssign(selected)
              onClose()
            }}
            className="h-9 flex-1 rounded-lg bg-brand text-[0.8125rem] font-medium text-brand-foreground transition-opacity outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring/60 disabled:opacity-40"
          >
            Передать
          </button>
        </footer>
      </div>
    </>
  )
}
