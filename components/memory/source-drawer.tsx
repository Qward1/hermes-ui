"use client"

import { useEffect, useState } from "react"
import { ArrowLeftRight, Pause, Play, Plus, RefreshCw, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { SourceStatusTag, sourceKindIcon } from "@/components/memory/source-primitives"
import { ingestedKinds, type MemorySourceEntry } from "@/lib/memory-sources-data"
import { vaultFolders, type VaultFolder } from "@/lib/vault-data"

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-[0.8125rem] font-medium text-foreground">{title}</h3>
      {children}
    </section>
  )
}

function FactList({ facts }: { facts: { label: string; value: string }[] }) {
  return (
    <dl className="flex flex-col gap-2.5 rounded-xl bg-elevated/60 p-3">
      {facts.map((fact) => (
        <div key={fact.label} className="flex flex-col gap-0.5">
          <dt className="text-[0.625rem] text-subtle">{fact.label}</dt>
          <dd className="text-[0.8125rem] leading-snug text-foreground">{fact.value}</dd>
        </div>
      ))}
    </dl>
  )
}

function AddFolderForm({
  available,
  onAdd,
  onCancel,
}: {
  available: VaultFolder[]
  onAdd: (folder: VaultFolder) => void
  onCancel: () => void
}) {
  const [value, setValue] = useState<VaultFolder>(available[0])

  return (
    <form
      className="flex flex-wrap items-center gap-2 rounded-lg bg-elevated/60 p-2"
      onSubmit={(event) => {
        event.preventDefault()
        onAdd(value)
      }}
    >
      <label className="min-w-0 flex-1">
        <span className="sr-only">Папка</span>
        <select
          value={value}
          onChange={(event) => setValue(event.target.value as VaultFolder)}
          className="h-9 w-full min-w-0 rounded-lg border border-input bg-surface px-2.5 text-[0.8125rem] text-foreground"
        >
          {available.map((folder) => (
            <option key={folder} value={folder}>
              {folder}
            </option>
          ))}
        </select>
      </label>
      <div className="flex shrink-0 items-center gap-2">
        <Button type="button" variant="ghost" size="sm" className="h-9 px-3" onClick={onCancel}>
          Отмена
        </Button>
        <Button type="submit" size="sm" className="h-9 px-3">
          Добавить
        </Button>
      </div>
    </form>
  )
}

export function SourceDrawer({
  source,
  onClose,
  onToggle,
  onSyncNow,
  onFoldersChange,
}: {
  source: MemorySourceEntry | null
  onClose: () => void
  onToggle: (id: string) => void
  onSyncNow: (id: string) => void
  onFoldersChange: (id: string, folders: VaultFolder[]) => void
}) {
  const [adding, setAdding] = useState(false)

  useEffect(() => {
    setAdding(false)
  }, [source?.id])

  useEffect(() => {
    if (!source) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [source, onClose])

  if (!source) return null

  const Icon = sourceKindIcon[source.kind]
  const folders = source.folders ?? []
  const available = vaultFolders.filter((folder) => !folders.includes(folder))
  const paused = source.status === "paused"

  return (
    <>
      <button
        type="button"
        aria-label="Закрыть источник"
        onClick={onClose}
        className="fixed inset-0 z-40 bg-background/70 md:bg-background/40"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label={source.name}
        className={cn(
          "fixed z-50 flex flex-col bg-surface",
          "inset-0 md:inset-y-0 md:right-0 md:left-auto md:w-[460px] md:border-l md:border-border",
        )}
      >
        <header className="flex shrink-0 items-start gap-3 px-4 pt-4 pb-3 md:px-5">
          <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-elevated text-muted-foreground">
            <Icon className="size-4" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-[0.9375rem] leading-snug font-semibold text-pretty text-foreground">{source.name}</h2>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <SourceStatusTag status={source.status} />
              <span aria-hidden className="text-subtle/50">·</span>
              <span className="text-[0.6875rem] text-subtle">{source.summary}</span>
            </div>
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

        <div className="flex min-h-0 flex-1 flex-col gap-7 overflow-y-auto px-4 pt-2 pb-8 md:px-5">
          {source.endpoints?.length ? (
            <Section title="Что синхронизируется">
              <div className="flex flex-col gap-2.5 rounded-xl bg-elevated/60 p-3">
                {source.endpoints.map((endpoint) => (
                  <div key={endpoint.label} className="flex flex-col gap-0.5">
                    <span className="text-[0.625rem] text-subtle">{endpoint.label}</span>
                    <span className="text-[0.8125rem] leading-snug text-foreground">{endpoint.value}</span>
                  </div>
                ))}
                <p className="flex items-center gap-2 border-t border-border/60 pt-2.5 text-[0.75rem] text-muted-foreground">
                  <ArrowLeftRight className="size-3.5 shrink-0 text-subtle" aria-hidden />
                  Двусторонняя синхронизация
                </p>
              </div>
            </Section>
          ) : null}

          <Section title="Детали">
            <FactList facts={source.facts} />
          </Section>

          <Section title="Как используется">
            <p className="text-[0.8125rem] leading-relaxed text-muted-foreground">{source.usage}</p>
          </Section>

          {folders.length || available.length ? (
            <Section title="Подключённые папки">
              <ul className="flex flex-col gap-1">
                {folders.map((folder) => (
                  <li
                    key={folder}
                    className="flex min-h-11 items-center gap-3 rounded-lg bg-elevated/60 px-3 py-1.5"
                  >
                    <span className="min-w-0 flex-1 truncate text-[0.8125rem] text-foreground">{folder}</span>
                    <button
                      type="button"
                      onClick={() => onFoldersChange(source.id, folders.filter((entry) => entry !== folder))}
                      className="h-8 shrink-0 rounded-lg px-2.5 text-[0.75rem] text-subtle transition-colors outline-none hover:bg-danger/10 hover:text-danger focus-visible:ring-2 focus-visible:ring-ring/60"
                    >
                      Удалить
                    </button>
                  </li>
                ))}
                {!folders.length ? (
                  <li className="px-1 text-[0.75rem] text-subtle">Пока нет подключённых папок.</li>
                ) : null}
              </ul>

              {adding && available.length ? (
                <AddFolderForm
                  available={available}
                  onCancel={() => setAdding(false)}
                  onAdd={(folder) => {
                    onFoldersChange(source.id, [...folders, folder])
                    setAdding(false)
                  }}
                />
              ) : available.length ? (
                <Button variant="ghost" size="sm" className="h-9 w-fit px-3" onClick={() => setAdding(true)}>
                  <Plus />
                  Добавить папку
                </Button>
              ) : null}
            </Section>
          ) : null}

          {source.syncable ? (
            <Section title="Что сохраняется">
              <ul className="flex flex-wrap gap-1.5">
                {ingestedKinds.map((kind) => (
                  <li
                    key={kind}
                    className="rounded-md bg-elevated/60 px-2 py-1 text-[0.6875rem] text-muted-foreground"
                  >
                    {kind}
                  </li>
                ))}
              </ul>
              <p className="mt-1 text-[0.75rem] leading-relaxed text-subtle">
                Hermes не загружает содержимое всех файлов в каждый запрос. Нужная информация ищется только при
                необходимости.
              </p>
            </Section>
          ) : null}

          <Section title="Последняя активность">
            <ul className="flex flex-col divide-y divide-border/60">
              {source.activity.map((entry) => (
                <li key={entry.id} className="flex items-baseline gap-3 px-1 py-2.5">
                  <span className="w-20 shrink-0 text-[0.6875rem] text-subtle tabular-nums">{entry.at}</span>
                  <span className="min-w-0 flex-1 text-[0.75rem] leading-snug text-muted-foreground">{entry.text}</span>
                </li>
              ))}
            </ul>
          </Section>

          <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-border pt-4">
            {source.syncable ? (
              <Button
                variant="outline"
                size="sm"
                className="h-9 px-3"
                disabled={paused || source.status === "updating"}
                onClick={() => onSyncNow(source.id)}
              >
                <RefreshCw className={cn(source.status === "updating" && "animate-spin")} />
                Синхронизировать сейчас
              </Button>
            ) : null}

            {source.essential ? (
              <p className="text-[0.75rem] leading-relaxed text-subtle">
                Внутреннее хранилище разговоров нельзя отключить.
              </p>
            ) : (
              <Button variant="ghost" size="sm" className="h-9 px-3" onClick={() => onToggle(source.id)}>
                {paused ? <Play /> : <Pause />}
                {paused ? "Возобновить" : "Поставить на паузу"}
              </Button>
            )}
          </div>
        </div>
      </aside>
    </>
  )
}
