"use client"

import { useEffect } from "react"
import Link from "next/link"
import { ChevronRight, X } from "lucide-react"
import { StateDot } from "@/components/system/system-primitives"
import type { SystemComponent } from "@/lib/system-data"

export function SystemDrawer({
  component,
  onClose,
}: {
  component: SystemComponent | null
  onClose: () => void
}) {
  useEffect(() => {
    if (!component) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [component, onClose])

  if (!component) return null

  return (
    <>
      <button
        type="button"
        aria-label="Закрыть компонент"
        onClick={onClose}
        className="fixed inset-0 z-40 bg-background/70 md:bg-background/40"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label={component.name}
        className="fixed inset-0 z-50 flex flex-col bg-surface md:inset-y-0 md:right-0 md:left-auto md:w-[400px] md:border-l md:border-border"
      >
        <header className="flex shrink-0 items-start gap-3 px-4 pt-4 pb-3 md:px-5">
          <div className="min-w-0 flex-1">
            <h2 className="text-[0.9375rem] leading-snug font-semibold text-foreground">{component.name}</h2>
            <StateDot state={component.state} className="mt-1.5" />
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

        <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 pt-2 pb-8 md:px-5">
          {component.facts?.length ? (
            <dl className="flex flex-col divide-y divide-border/60">
              {component.facts.map((fact) => (
                <div key={fact.label} className="flex items-baseline justify-between gap-4 py-2.5">
                  <dt className="text-[0.75rem] text-subtle">{fact.label}</dt>
                  <dd className="text-right text-[0.8125rem] text-foreground tabular-nums">{fact.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}

          {component.note ? (
            <p className="text-[0.75rem] leading-relaxed text-muted-foreground">{component.note}</p>
          ) : null}

          {component.link ? (
            <Link
              href={component.link.href}
              className="group mt-auto flex items-center justify-between gap-3 rounded-lg bg-elevated/60 px-3 py-2.5 transition-colors outline-none hover:bg-elevated focus-visible:ring-2 focus-visible:ring-ring/60"
            >
              <span className="text-[0.8125rem] text-muted-foreground group-hover:text-foreground">
                {component.link.label}
              </span>
              <ChevronRight className="size-3.5 shrink-0 text-subtle" aria-hidden />
            </Link>
          ) : null}
        </div>
      </aside>
    </>
  )
}
