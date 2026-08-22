"use client"

import { useEffect, useState } from "react"
import { X } from "lucide-react"
import { StepList, UsageBlock } from "@/components/tasks/pipeline/pipeline-primitives"
import type { AgentExecution } from "@/lib/pipeline-data"
import type { Task } from "@/lib/tasks-data"

/** Final gate: read the outcome, then accept or send it back with a reason. */
export function ReviewSheet({
  task,
  execution,
  onClose,
  onAccept,
  onReturn,
}: {
  task: Task
  execution: AgentExecution
  onClose: () => void
  onAccept: () => void
  onReturn: (note: string) => void
}) {
  const [returning, setReturning] = useState(false)
  const [note, setNote] = useState("")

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
        aria-label="Закрыть результат"
        onClick={onClose}
        className="fixed inset-0 z-40 bg-background/70 md:bg-background/40"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`Результат: ${task.title}`}
        className="fixed inset-0 z-50 flex flex-col bg-surface md:inset-y-0 md:right-0 md:left-auto md:w-[460px] md:border-l md:border-border"
      >
        <header className="flex shrink-0 items-start gap-3 px-4 pt-4 pb-3 md:px-5">
          <div className="min-w-0 flex-1">
            <p className="text-[0.6875rem] text-subtle">{task.projectName}</p>
            <h2 className="mt-0.5 text-[0.9375rem] leading-snug font-semibold text-pretty text-foreground">
              {task.title}
            </h2>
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

        <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-4 pt-2 pb-6 md:px-5">
          <p className="text-[0.8125rem] text-muted-foreground">Все этапы завершены</p>

          <section className="flex flex-col gap-2">
            <h3 className="text-[0.8125rem] font-medium text-foreground">Что сделали агенты</h3>
            <StepList plan={execution.plan} />
          </section>

          {execution.testsResult && execution.testsResult !== "—" ? (
            <section className="flex items-baseline justify-between gap-2">
              <h3 className="text-[0.8125rem] font-medium text-foreground">Tests</h3>
              <span className="text-[0.8125rem] text-muted-foreground tabular-nums">{execution.testsResult}</span>
            </section>
          ) : null}

          {execution.deliverables?.length ? (
            <section className="flex flex-col gap-2">
              <h3 className="text-[0.8125rem] font-medium text-foreground">Ожидаемый результат</h3>
              <ul className="flex flex-col gap-1">
                {execution.deliverables.map((item) => (
                  <li key={item} className="flex items-baseline gap-2">
                    <span aria-hidden className="mt-1.5 size-1 shrink-0 rounded-full bg-subtle/70" />
                    <span className="text-[0.8125rem] leading-snug text-muted-foreground">{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section className="flex flex-col gap-2">
            <h3 className="text-[0.8125rem] font-medium text-foreground">Использовано</h3>
            <UsageBlock execution={execution} />
          </section>

          {execution.activity.length ? (
            <section className="flex flex-col gap-2">
              <h3 className="text-[0.8125rem] font-medium text-foreground">Последняя активность</h3>
              <ul className="flex flex-col gap-1.5">
                {execution.activity.slice(0, 6).map((event) => (
                  <li key={event.id} className="flex items-baseline gap-2.5">
                    <span className="w-16 shrink-0 text-[0.6875rem] text-subtle/80 tabular-nums">{event.at}</span>
                    <span className="min-w-0 text-[0.75rem] leading-snug text-subtle">{event.text}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {returning ? (
            <section className="flex flex-col gap-2">
              <label htmlFor="rework-note" className="text-[0.8125rem] font-medium text-foreground">
                Что нужно исправить?
              </label>
              <textarea
                id="rework-note"
                rows={3}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder="Например: тесты не покрывают повторный refresh"
                className="w-full resize-none rounded-lg bg-elevated px-2.5 py-2 text-[0.8125rem] leading-relaxed text-foreground outline-none placeholder:text-subtle focus-visible:ring-2 focus-visible:ring-ring/60"
              />
            </section>
          ) : null}
        </div>

        <footer className="flex shrink-0 items-center gap-2 border-t border-border bg-surface px-4 py-3 md:px-5">
          {returning ? (
            <>
              <button
                type="button"
                disabled={!note.trim()}
                onClick={() => {
                  onReturn(note.trim())
                  onClose()
                }}
                className="h-9 flex-1 rounded-lg bg-brand text-[0.8125rem] font-medium text-brand-foreground transition-opacity outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring/60 disabled:opacity-40"
              >
                Вернуть в работу
              </button>
              <button
                type="button"
                onClick={() => setReturning(false)}
                className="h-9 rounded-lg px-3 text-[0.8125rem] text-muted-foreground transition-colors outline-none hover:bg-elevated hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60"
              >
                Отмена
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => {
                  onAccept()
                  onClose()
                }}
                className="h-9 flex-1 rounded-lg bg-brand text-[0.8125rem] font-medium text-brand-foreground transition-opacity outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring/60"
              >
                Принять
              </button>
              <button
                type="button"
                onClick={() => setReturning(true)}
                className="h-9 rounded-lg px-3 text-[0.8125rem] text-muted-foreground transition-colors outline-none hover:bg-elevated hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60"
              >
                Вернуть в работу
              </button>
            </>
          )}
        </footer>
      </aside>
    </>
  )
}
