"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { ChevronLeft, FilePlus2, FileText, Folder, Search, Sparkles, Trash2, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { initialVaultFiles, vaultFilesLabel, vaultFolders, type VaultFile, type VaultFolder } from "@/lib/vault-data"

function MarkdownDocument({ content }: { content: string }) {
  const lines = content.split("\n")
  return (
    <article className="flex max-w-2xl flex-col gap-3 text-[0.875rem] leading-relaxed text-muted-foreground">
      {lines.map((line, index) => {
        const key = `${index}-${line.slice(0, 12)}`
        if (!line.trim()) return <div key={key} className="h-1" />
        if (line.startsWith("# ")) return <h1 key={key} className="text-balance text-[1.5rem] leading-tight font-semibold text-foreground">{line.slice(2)}</h1>
        if (line.startsWith("## ")) return <h2 key={key} className="pt-3 text-[1rem] font-semibold text-foreground">{line.slice(3)}</h2>
        if (line.startsWith("> ")) return <blockquote key={key} className="border-l-2 border-brand/50 pl-3 text-muted-foreground">{line.slice(2)}</blockquote>
        if (line.startsWith("- ")) return <p key={key} className="flex gap-2 pl-1"><span className="text-subtle">•</span><span>{line.slice(2)}</span></p>
        if (line.startsWith("`") && line.endsWith("`")) return <code key={key} className="w-fit rounded-md bg-elevated px-2 py-1 font-mono text-[0.75rem] text-foreground">{line.slice(1, -1)}</code>
        return <p key={key}>{line}</p>
      })}
    </article>
  )
}

export type MemoryView = "records" | "vault" | "sources"

function ViewTabs({ active, onChange }: { active: MemoryView; onChange: (view: MemoryView) => void }) {
  return (
    <div className="flex border-b border-border" role="tablist" aria-label="Раздел памяти">
      {([['records', 'Записи'], ['vault', 'Vault'], ['sources', 'Источники']] as const).map(([id, label]) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={active === id}
          onClick={() => onChange(id)}
          className={cn(
            "min-h-10 border-b-2 px-3 text-[0.8125rem] transition-colors",
            active === id ? "border-brand text-foreground" : "border-transparent text-muted-foreground hover:text-foreground",
          )}
        >
          {label}
        </button>
      ))}
    </div>
  )
}

export { ViewTabs }

export function VaultView({ onViewChange }: { onViewChange: (view: MemoryView) => void }) {
  const [files, setFiles] = useState<VaultFile[]>(initialVaultFiles)
  const [folder, setFolder] = useState<VaultFolder>("Projects")
  const [query, setQuery] = useState("")
  const [selectedId, setSelectedId] = useState<string | null>(initialVaultFiles[0]?.id ?? null)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState("")
  const [savedDraft, setSavedDraft] = useState("")
  const [confirmDelete, setConfirmDelete] = useState(false)

  const selected = files.find((file) => file.id === selectedId) ?? null
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return files.filter((file) => {
      if (!needle && file.folder !== folder) return false
      if (!needle) return true
      return `${file.filename} ${file.title} ${file.content} ${file.folder} ${file.projectName ?? ""}`.toLowerCase().includes(needle)
    })
  }, [files, folder, query])
  const unsaved = editing && draft !== savedDraft

  const openFile = (file: VaultFile) => {
    setSelectedId(file.id)
    setDraft(file.content)
    setSavedDraft(file.content)
    setEditing(false)
  }

  const createNote = () => {
    const id = `note-${Date.now()}`
    const file: VaultFile = {
      id,
      title: "Новая заметка",
      filename: "new-note.md",
      folder: folder === "Archive" ? "Inbox" : folder,
      updatedAt: "Не сохранено",
      content: "# Новая заметка\n\n",
    }
    setFiles((current) => [file, ...current])
    setSelectedId(id)
    setDraft(file.content)
    setSavedDraft("")
    setEditing(true)
  }

  const closeDocument = () => {
    if (unsaved && !window.confirm("Закрыть заметку без сохранения?")) return
    setSelectedId(null)
    setEditing(false)
  }

  return (
    <>
      <div className="mx-auto flex w-full max-w-[1180px] flex-col gap-5 px-4 py-6 md:px-8 md:py-8">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-col gap-1">
            <h1 className="text-[1.375rem] font-semibold tracking-tight">Память</h1>
            <p className="text-[0.8125rem] text-muted-foreground">Hermes Vault · {vaultFilesLabel(files.length)}</p>
          </div>
          <Button size="sm" onClick={createNote} className="w-fit shrink-0">
            <FilePlus2 />
            Заметка
          </Button>
        </header>

        <ViewTabs active="vault" onChange={onViewChange} />

        <div className="overflow-hidden rounded-xl border border-border bg-surface md:grid md:min-h-[610px] md:grid-cols-[240px_minmax(0,1fr)]">
          <aside className={cn("flex min-h-[560px] flex-col border-border md:min-h-0 md:border-r", selected && "hidden md:flex")}>
            <div className="border-b border-border p-3">
              <label className="relative block">
                <Search className="absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-subtle" aria-hidden />
                <span className="sr-only">Поиск в Vault</span>
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Найти файл..."
                  className="h-10 w-full rounded-lg border border-input bg-elevated pr-3 pl-9 text-[0.8125rem] text-foreground placeholder:text-subtle md:h-9"
                />
              </label>
            </div>

            <nav className="flex gap-1 overflow-x-auto border-b border-border p-2 md:flex-col md:overflow-visible" aria-label="Папки Vault">
              {vaultFolders.map((entry) => {
                const count = files.filter((file) => file.folder === entry).length
                return (
                  <button
                    key={entry}
                    type="button"
                    onClick={() => { setFolder(entry); setQuery("") }}
                    className={cn(
                      "flex min-h-10 shrink-0 items-center gap-2 rounded-lg px-3 text-left text-[0.8125rem] transition-colors md:w-full",
                      folder === entry && !query ? "bg-accent text-foreground" : "text-muted-foreground hover:bg-elevated hover:text-foreground",
                    )}
                  >
                    <Folder className="size-4 shrink-0" aria-hidden />
                    <span>{entry}</span>
                    <span className="ml-auto text-[0.6875rem] tabular-nums text-subtle">{count}</span>
                  </button>
                )
              })}
            </nav>

            <div className="min-h-0 flex-1 overflow-y-auto p-2">
              <p className="px-2 py-1.5 text-[0.6875rem] font-medium text-subtle">{query ? "Результаты" : folder}</p>
              {filtered.length ? (
                <ul className="flex flex-col gap-1">
                  {filtered.map((file) => (
                    <li key={file.id}>
                      <button
                        type="button"
                        onClick={() => openFile(file)}
                        className={cn(
                          "flex min-h-14 w-full items-start gap-2.5 rounded-lg px-2 py-2.5 text-left transition-colors",
                          selectedId === file.id ? "bg-accent" : "hover:bg-elevated",
                        )}
                      >
                        <FileText className="mt-0.5 size-4 shrink-0 text-subtle" aria-hidden />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[0.8125rem] font-medium text-foreground">{file.filename}</span>
                          <span className="mt-0.5 block truncate text-[0.6875rem] text-subtle">{file.projectName ?? file.folder} · {file.updatedAt}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="flex flex-col items-center gap-2 px-4 py-12 text-center">
                  <Folder className="size-5 text-subtle" aria-hidden />
                  <p className="text-[0.8125rem] font-medium">Папка пуста</p>
                  <p className="text-[0.75rem] leading-relaxed text-muted-foreground">Создайте заметку или выберите другую папку.</p>
                </div>
              )}
            </div>
          </aside>

          <main className={cn("min-w-0", !selected && "hidden md:block")}>
            {selected ? (
              <div className="flex min-h-[calc(100dvh-8rem)] flex-col md:min-h-[610px]">
                <header className="flex min-h-16 items-center gap-2 border-b border-border px-3 py-2 md:px-5">
                  <Button variant="ghost" size="icon-sm" className="md:hidden" onClick={closeDocument} aria-label="Назад к файлам">
                    <ChevronLeft />
                  </Button>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[0.875rem] font-medium text-foreground">{selected.filename}{unsaved ? " · Не сохранено" : ""}</p>
                    <p className="truncate text-[0.6875rem] text-subtle">{selected.folder} · {selected.updatedAt}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    {editing ? (
                      <>
                        <Button variant="ghost" size="sm" onClick={() => { setDraft(savedDraft); setEditing(false) }}>Отмена</Button>
                        <Button size="sm" onClick={() => {
                          setFiles((current) => current.map((file) => file.id === selected.id ? { ...file, content: draft, updatedAt: "Только что" } : file))
                          setSavedDraft(draft)
                          setEditing(false)
                        }}>Сохранить</Button>
                      </>
                    ) : (
                      <Button variant="outline" size="sm" onClick={() => { setDraft(selected.content); setSavedDraft(selected.content); setEditing(true) }}>Редактировать</Button>
                    )}
                    <Button variant="ghost" size="icon-sm" onClick={() => setConfirmDelete(true)} aria-label="Удалить файл">
                      <Trash2 />
                    </Button>
                    <Button variant="ghost" size="icon-sm" className="hidden md:inline-flex" onClick={closeDocument} aria-label="Закрыть документ">
                      <X />
                    </Button>
                  </div>
                </header>

                <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 py-6 md:px-8 md:py-8">
                  {editing ? (
                    <textarea
                      autoFocus
                      value={draft}
                      onChange={(event) => setDraft(event.target.value)}
                      aria-label="Markdown содержимое"
                      className="min-h-[60dvh] w-full flex-1 resize-none bg-transparent font-mono text-[0.875rem] leading-relaxed text-foreground outline-none placeholder:text-subtle"
                    />
                  ) : (
                    <MarkdownDocument content={selected.content} />
                  )}

                  {!editing ? (
                    <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border pt-5 text-[0.6875rem] text-subtle">
                      <span className="inline-flex items-center gap-1.5 text-brand/90"><Sparkles className="size-3.5" aria-hidden />Доступно Hermes</span>
                      {selected.projectSlug ? <Link href={`/projects/${selected.projectSlug}`} className="hover:text-foreground">Связанный проект · {selected.projectName}</Link> : null}
                      <span>Source · Hermes Vault</span>
                    </div>
                  ) : null}
                </div>
              </div>
            ) : (
              <div className="grid min-h-[610px] place-items-center px-6 text-center">
                <div className="flex max-w-xs flex-col items-center gap-2">
                  <FileText className="size-6 text-subtle" aria-hidden />
                  <p className="text-[0.875rem] font-medium">Выберите документ</p>
                  <p className="text-[0.75rem] leading-relaxed text-muted-foreground">Откройте Markdown-файл слева или создайте новую заметку.</p>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>

      {confirmDelete && selected ? (
        <div className="fixed inset-0 z-[70] grid place-items-center p-4">
          <button type="button" aria-label="Отмена" className="absolute inset-0 bg-background/80" onClick={() => setConfirmDelete(false)} />
          <section role="dialog" aria-modal="true" aria-labelledby="delete-vault-title" className="relative flex w-full max-w-sm flex-col gap-5 rounded-xl border border-border bg-elevated p-5 shadow-2xl">
            <div className="flex flex-col gap-1.5">
              <h2 id="delete-vault-title" className="text-[0.9375rem] font-semibold">Удалить {selected.filename}?</h2>
              <p className="text-[0.8125rem] leading-relaxed text-muted-foreground">Файл будет удалён из локального прототипа Vault.</p>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={() => setConfirmDelete(false)}>Отмена</Button>
              <Button variant="destructive" size="sm" onClick={() => {
                setFiles((current) => current.filter((file) => file.id !== selected.id))
                setSelectedId(null)
                setEditing(false)
                setConfirmDelete(false)
              }}>Удалить</Button>
            </div>
          </section>
        </div>
      ) : null}
    </>
  )
}
