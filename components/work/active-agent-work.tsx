import { Terminal, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"
import { Section } from "@/components/ui/section"
import type { ActiveWorkItem } from "@/lib/mock-data"

const stateDot = {
  running: "bg-success",
  thinking: "bg-brand",
  waiting: "bg-subtle",
} as const

/**
 * Shared between the Today page and project overviews. Status, elapsed time and
 * the latest step — never a fabricated completion percentage.
 */
export function ActiveAgentWork({
  items,
  title = "Сейчас в работе",
  showProject = true,
}: {
  items: ActiveWorkItem[]
  title?: string
  showProject?: boolean
}) {
  if (items.length === 0) return null

  return (
    <Section title={title} meta={String(items.length)}>
      <div className="flex flex-col gap-2">
        {items.map((item) => {
          const Icon = item.agent === "Codex" ? Terminal : Sparkles
          return (
            <article key={item.id} className="group rounded-xl bg-surface/70 p-3.5">
              <div className="flex min-w-0 items-start gap-3">
                <span className="mt-px grid size-7 shrink-0 place-items-center rounded-lg bg-elevated text-muted-foreground">
                  <Icon className="size-3.5" />
                </span>

                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <div className="flex min-w-0 flex-col gap-1.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                    <div className="min-w-0">
                      <p className="text-sm leading-snug font-medium text-foreground">{item.title}</p>
                      <p className="mt-0.5 flex flex-wrap items-baseline gap-x-2 text-xs text-muted-foreground">
                        <span className="font-medium">{item.agent}</span>
                        {showProject && item.project ? (
                          <>
                            <span aria-hidden className="text-subtle/70">
                              ·
                            </span>
                            <span>{item.project}</span>
                          </>
                        ) : null}
                      </p>
                    </div>

                    <p className="flex shrink-0 items-center gap-2 text-[0.6875rem] whitespace-nowrap">
                      <span className="flex items-center gap-1.5 font-medium text-muted-foreground">
                        <span aria-hidden className={cn("size-1.5 rounded-full", stateDot[item.state])} />
                        {item.status}
                      </span>
                      <span aria-hidden className="text-subtle/70">
                        ·
                      </span>
                      <span className="text-subtle tabular-nums">{item.elapsed}</span>
                    </p>
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                    <p className="min-w-0 truncate text-xs text-subtle">{item.lastStep}</p>
                    <div className="flex shrink-0 items-center gap-1 text-xs">
                      <button
                        type="button"
                        className="h-6 rounded-md px-2 text-muted-foreground transition-colors hover:bg-elevated hover:text-foreground"
                      >
                        Подробнее
                      </button>
                      <button
                        type="button"
                        className="h-6 rounded-md px-2 text-subtle transition-colors hover:bg-danger/10 hover:text-danger"
                      >
                        Остановить
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </Section>
  )
}
