"use client"

import { useState } from "react"
import { Check } from "lucide-react"
import { cn } from "@/lib/utils"
import { Section, Panel, RowList } from "@/components/ui/section"
import { PriorityTag } from "@/components/ui/meta"
import type { NextAction } from "@/lib/projects-data"

export function ProjectNextActions({ actions }: { actions: NextAction[] }) {
  const [done, setDone] = useState<string[]>([])

  if (actions.length === 0) {
    return (
      <Section title="Следующие действия">
        <Panel className="px-3.5 py-8">
          <p className="text-center text-[0.8125rem] text-muted-foreground">Активных действий нет</p>
          <p className="mt-1 text-center text-xs text-subtle">Проект вернётся в работу позже</p>
        </Panel>
      </Section>
    )
  }

  return (
    <Section title="Следующие действия" meta={String(actions.length)}>
      <Panel className="py-1">
        <RowList>
          {actions.map((action) => {
            const checked = done.includes(action.id)
            const overdue = action.when === "Просрочено"

            return (
              <li key={action.id}>
                <div className="group flex items-center gap-3 rounded-lg px-3.5 py-2 transition-colors hover:bg-elevated/60">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    onClick={() =>
                      setDone((prev) => (checked ? prev.filter((id) => id !== action.id) : [...prev, action.id]))
                    }
                    className={cn(
                      "grid size-4 shrink-0 place-items-center rounded-[5px] border transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
                      checked
                        ? "border-brand/50 bg-brand-muted text-brand"
                        : "border-border-strong text-transparent hover:border-brand/50",
                    )}
                  >
                    <Check className="size-2.5" strokeWidth={3} />
                  </button>

                  <span className="min-w-0 flex-1">
                    <span
                      className={cn(
                        "block truncate text-[0.8125rem] leading-snug",
                        checked ? "text-subtle line-through" : "text-foreground",
                      )}
                    >
                      {action.title}
                    </span>
                  </span>

                  <span className="flex shrink-0 items-center gap-2.5">
                    {action.priority ? <PriorityTag priority={action.priority} /> : null}
                    <span
                      className={cn(
                        "text-[0.6875rem] whitespace-nowrap",
                        overdue ? "font-medium text-danger" : "text-subtle",
                      )}
                    >
                      {action.when}
                    </span>
                  </span>
                </div>
              </li>
            )
          })}
        </RowList>
      </Panel>
    </Section>
  )
}
