"use client"

import { useState } from "react"
import { AlertTriangle, Check } from "lucide-react"
import { cn } from "@/lib/utils"
import {
  ComponentRow,
  ResourceBar,
  SourceRow,
  SystemSection,
} from "@/components/system/system-primitives"
import { SystemDrawer } from "@/components/system/system-drawer"
import {
  dataSources,
  hermesPatch,
  issueLevelLabel,
  maintenance,
  patchStateLabel,
  recentIssues,
  resources,
  storage,
  systemComponents,
  systemSummary,
} from "@/lib/system-data"

function HermesPatchCard() {
  const [open, setOpen] = useState(false)

  return (
    <div className="flex flex-col gap-3 rounded-xl bg-surface p-3.5">
      <dl className="flex flex-wrap gap-x-8 gap-y-3">
        <div>
          <dt className="text-[0.6875rem] text-subtle">Версия</dt>
          <dd className="mt-0.5 text-[0.8125rem] text-foreground tabular-nums">{hermesPatch.version}</dd>
        </div>
        <div>
          <dt className="text-[0.6875rem] text-subtle">Compatibility patch</dt>
          <dd
            className={cn(
              "mt-0.5 text-[0.8125rem]",
              hermesPatch.state === "ok" ? "text-success" : "text-warning",
            )}
          >
            {patchStateLabel[hermesPatch.state]}
          </dd>
        </div>
        <div>
          <dt className="text-[0.6875rem] text-subtle">Проверено</dt>
          <dd className="mt-0.5 text-[0.8125rem] text-muted-foreground">{hermesPatch.checked}</dd>
        </div>
      </dl>

      <div className="flex flex-col gap-2 border-t border-border/60 pt-2.5">
        <button
          type="button"
          onClick={() => setOpen((current) => !current)}
          aria-expanded={open}
          className="self-start rounded-md text-[0.75rem] text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60"
        >
          {open ? "Скрыть" : "Подробнее"}
        </button>
        {open ? (
          <div className="flex flex-col gap-1.5">
            {hermesPatch.explanation.map((line) => (
              <p key={line} className="text-[0.75rem] leading-relaxed text-muted-foreground">
                {line}
              </p>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  )
}

export function SystemPage() {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const summary = systemSummary()
  const selected = systemComponents.find((item) => item.id === selectedId) ?? null

  return (
    <>
      <div className="mx-auto flex w-full max-w-[1180px] flex-col gap-7 px-4 py-6 md:px-8 md:py-8">
        <header className="flex flex-col gap-1">
          <h1 className="text-[1.375rem] font-semibold tracking-tight">Система</h1>
          <p className="flex items-center gap-2 text-[0.8125rem] text-muted-foreground">
            <span
              className={cn("size-1.5 rounded-full", summary.healthy ? "bg-success" : "bg-warning")}
              aria-hidden
            />
            {summary.text}
          </p>
        </header>

        <SystemSection title="Компоненты">
          <ul className="flex flex-col divide-y divide-border/60">
            {systemComponents.map((component) => (
              <ComponentRow
                key={component.id}
                component={component}
                selected={selectedId === component.id}
                onSelect={() => setSelectedId(component.id)}
              />
            ))}
          </ul>
        </SystemSection>

        <div className="grid gap-7 md:grid-cols-2">
          <SystemSection title="Ресурсы">
            <ul className="flex flex-col gap-4 rounded-xl bg-surface p-3.5">
              {resources.map((resource) => (
                <ResourceBar key={resource.id} resource={resource} />
              ))}
            </ul>
          </SystemSection>

          <SystemSection title="Хранилище">
            <div className="flex flex-col gap-3 rounded-xl bg-surface p-3.5">
              <div className="flex flex-col gap-1.5">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-[0.75rem] text-muted-foreground">Codex logs</span>
                  <span className="text-[0.75rem] text-foreground tabular-nums">
                    {storage.codexLogs.current} / {storage.codexLogs.limit}
                  </span>
                </div>
                <div className="h-1 overflow-hidden rounded-full bg-elevated" role="presentation">
                  <div
                    className="h-full rounded-full bg-success/70"
                    style={{ width: `${storage.codexLogs.percent}%` }}
                  />
                </div>
                <span className="text-[0.6875rem] text-subtle">{storage.codexLogs.retention}</span>
              </div>
              <dl className="flex flex-col gap-2 border-t border-border/60 pt-2.5">
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-[0.6875rem] text-subtle">Последняя очистка</dt>
                  <dd className="text-[0.75rem] text-muted-foreground tabular-nums">
                    {storage.codexLogs.lastCleanup}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-[0.6875rem] text-subtle">Memory database</dt>
                  <dd className="text-[0.75rem] text-muted-foreground tabular-nums">{storage.memoryDatabase}</dd>
                </div>
              </dl>
            </div>
          </SystemSection>
        </div>

        <SystemSection title="Hermes">
          <HermesPatchCard />
        </SystemSection>

        <SystemSection title="Источники данных">
          <ul className="flex flex-col divide-y divide-border/60">
            {dataSources.map((source) => (
              <SourceRow key={source.id} source={source} />
            ))}
          </ul>
        </SystemSection>

        <div className="grid gap-7 md:grid-cols-2">
          <SystemSection title="Последние проблемы">
            {recentIssues.length ? (
              <ul className="flex flex-col divide-y divide-border/60">
                {recentIssues.map((issue) => {
                  const Icon = issue.level === "warning" ? AlertTriangle : Check
                  return (
                    <li key={issue.id} className="flex flex-col gap-1 px-2.5 py-3">
                      <div className="flex items-center gap-2">
                        <span className="text-[0.75rem] text-muted-foreground tabular-nums">{issue.at}</span>
                        <span
                          className={cn(
                            "ml-auto inline-flex shrink-0 items-center gap-1 text-[0.6875rem]",
                            issue.level === "warning" ? "text-warning" : "text-success",
                          )}
                        >
                          <Icon className="size-3" aria-hidden />
                          {issueLevelLabel[issue.level]}
                        </span>
                      </div>
                      <p className="text-[0.75rem] leading-relaxed text-muted-foreground">{issue.text}</p>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <p className="px-2.5 py-3 text-[0.75rem] text-subtle">Критических ошибок нет</p>
            )}
          </SystemSection>

          <SystemSection title="Обслуживание">
            <ul className="flex flex-col divide-y divide-border/60">
              {maintenance.map((item) => (
                <li key={item.id} className="flex flex-col gap-0.5 px-2.5 py-3">
                  <span className="text-[0.8125rem] text-foreground">{item.label}</span>
                  <span className="text-[0.75rem] text-muted-foreground">{item.detail}</span>
                </li>
              ))}
            </ul>
          </SystemSection>
        </div>
      </div>

      <SystemDrawer component={selected} onClose={() => setSelectedId(null)} />
    </>
  )
}
