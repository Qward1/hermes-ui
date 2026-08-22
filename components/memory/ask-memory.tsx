"use client"

import { useEffect, useState } from "react"
import { Sparkles, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { MemoryTypeTag } from "@/components/memory/memory-primitives"
import { askMemoryAnswers, askMemorySuggestions, memories, recordsLabel, type MemoryItem } from "@/lib/memory-data"

type AskResult = {
  answer: string
  bullets?: string[]
  items: MemoryItem[]
}

const significant = (value: string) =>
  value
    .toLowerCase()
    .split(/[^a-zа-яё0-9_]+/i)
    .filter((word) => word.length > 3)

/**
 * Deterministic local behaviour only: match one of the prepared questions,
 * otherwise fall back to a plain word search over the mock records.
 */
function answerQuestion(question: string, pool: MemoryItem[]): AskResult {
  const words = significant(question)

  let best: (typeof askMemoryAnswers)[number] | undefined
  let bestScore = 0
  for (const preset of askMemoryAnswers) {
    const presetWords = new Set(significant(preset.question))
    const score = words.filter((word) => presetWords.has(word)).length
    if (score > bestScore) {
      best = preset
      bestScore = score
    }
  }

  if (best && bestScore >= 2) {
    const items = best.memoryIds.map((id) => pool.find((item) => item.id === id)).filter(Boolean) as MemoryItem[]
    return { answer: best.answer, bullets: best.bullets, items }
  }

  const items = pool.filter((item) => {
    const haystack = `${item.title} ${item.content} ${item.projectName ?? ""} ${item.sourceLabel ?? ""}`.toLowerCase()
    return words.some((word) => haystack.includes(word))
  })

  return {
    answer: items.length
      ? `По запросу найдено ${recordsLabel(items.length)}. Ниже — то, что Hermes сохранил по этой теме.`
      : "По этому запросу в памяти пока ничего нет. Попробуйте сформулировать иначе или уточнить проект.",
    items,
  }
}

export function AskMemory({
  open,
  onClose,
  pool,
  onShowRecords,
  onOpenMemory,
}: {
  open: boolean
  onClose: () => void
  pool: MemoryItem[]
  onShowRecords: (ids: string[]) => void
  onOpenMemory: (id: string) => void
}) {
  const [question, setQuestion] = useState("")
  const [result, setResult] = useState<AskResult | null>(null)
  const [sourcesOpen, setSourcesOpen] = useState(false)

  useEffect(() => {
    if (open) return
    setQuestion("")
    setResult(null)
    setSourcesOpen(false)
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, onClose])

  if (!open) return null

  const ask = (value: string) => {
    const trimmed = value.trim()
    if (!trimmed) return
    setQuestion(trimmed)
    setResult(answerQuestion(trimmed, pool))
    setSourcesOpen(false)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4">
      <button type="button" aria-label="Закрыть" className="absolute inset-0 bg-background/80" onClick={onClose} />

      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="ask-memory-title"
        className="relative flex max-h-[88dvh] w-full flex-col gap-4 rounded-t-2xl border border-border bg-elevated p-4 shadow-2xl sm:max-w-xl sm:rounded-xl sm:p-5"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <h2 id="ask-memory-title" className="text-[0.9375rem] font-semibold">
              Спросить память
            </h2>
            <p className="text-[0.75rem] text-muted-foreground">Что хотите найти в памяти?</p>
          </div>
          <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label="Закрыть">
            <X />
          </Button>
        </div>

        <form
          className="flex flex-col gap-2 sm:flex-row"
          onSubmit={(event) => {
            event.preventDefault()
            ask(question)
          }}
        >
          <label className="min-w-0 flex-1">
            <span className="sr-only">Вопрос к памяти</span>
            <input
              autoFocus
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder="Например: что мы решили по auth refresh?"
              className="h-11 w-full rounded-lg border border-input bg-surface px-3 text-[0.8125rem] text-foreground placeholder:text-subtle sm:h-9"
            />
          </label>
          <Button type="submit" size="sm" disabled={!question.trim()} className="h-11 sm:h-9">
            <Sparkles />
            Спросить
          </Button>
        </form>

        <div className="min-h-0 flex-1 overflow-y-auto">
          {result ? (
            <div className="flex flex-col gap-4">
              <div className="rounded-xl bg-surface p-4">
                <p className="text-[0.8125rem] leading-relaxed text-muted-foreground">{result.answer}</p>
                {result.bullets?.length ? (
                  <ul className="mt-2.5 flex flex-col gap-1.5">
                    {result.bullets.map((bullet) => (
                      <li key={bullet} className="flex gap-2 text-[0.8125rem] leading-relaxed text-muted-foreground">
                        <span className="text-brand">·</span>
                        {bullet}
                      </li>
                    ))}
                  </ul>
                ) : null}
                {result.items.length ? (
                  <p className="mt-3 border-t border-border pt-3 text-[0.6875rem] text-subtle">
                    Использовано {recordsLabel(result.items.length)}
                  </p>
                ) : null}
              </div>

              {result.items.length ? (
                <div className="flex flex-col gap-2">
                  <div className="flex flex-wrap gap-2">
                    <Button variant="outline" size="sm" onClick={() => onShowRecords(result.items.map((item) => item.id))}>
                      Показать записи
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => setSourcesOpen((value) => !value)}>
                      {sourcesOpen ? "Скрыть источники" : "Источники"}
                    </Button>
                  </div>

                  {sourcesOpen ? (
                    <ul className="flex flex-col divide-y divide-border rounded-xl bg-surface/70 px-1">
                      {result.items.map((item) => (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => onOpenMemory(item.id)}
                            className="flex w-full flex-col gap-1 rounded-lg px-2.5 py-2.5 text-left transition-colors hover:bg-elevated/70"
                          >
                            <MemoryTypeTag type={item.type} />
                            <span className="text-[0.75rem] leading-snug text-foreground">{item.title}</span>
                            <span className="text-[0.6875rem] text-subtle">
                              {item.projectName ?? "Без проекта"} · {item.occurredAt}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <p className="text-[0.6875rem] text-subtle">Примеры</p>
              <ul className="flex flex-col gap-1.5">
                {askMemorySuggestions.map((suggestion) => (
                  <li key={suggestion}>
                    <button
                      type="button"
                      onClick={() => ask(suggestion)}
                      className="w-full rounded-lg bg-surface px-3 py-3 text-left text-[0.8125rem] text-muted-foreground transition-colors hover:text-foreground sm:py-2.5"
                    >
                      {suggestion}
                    </button>
                  </li>
                ))}
              </ul>
              <p className="mt-1 text-[0.6875rem] text-subtle">
                Поиск идёт по {recordsLabel(memories.length)} в текущем прототипе.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
