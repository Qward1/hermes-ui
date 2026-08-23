"use client"

import { useState } from "react"
import { ModelControls } from "@/components/models/model-controls"
import { useModels } from "@/components/models/models-store"
import { ArrowLeft, ArrowUp, FileText, Lightbulb, ListChecks, PanelRight, Paperclip, Sparkles, Terminal, User } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Conversation, ConversationActor, Message, MessageSource } from "@/lib/conversations-data"

const actorMeta: Record<ConversationActor, { label: string; icon: typeof Sparkles; avatar: string }> = {
  me: { label: "Вы", icon: User, avatar: "bg-elevated text-muted-foreground" },
  hermes: { label: "Hermes", icon: Sparkles, avatar: "bg-brand-muted text-brand" },
  codex: { label: "Codex", icon: Terminal, avatar: "bg-elevated text-muted-foreground" },
}
const sourceIcon = { file: FileText, decision: Lightbulb, task: ListChecks }

function Sources({ sources }: { sources: MessageSource[] }) {
  return (
    <div className="mt-3 flex flex-col gap-1 border-t border-border/60 pt-2.5">
      <span className="text-[0.625rem] font-medium tracking-[0.1em] text-subtle uppercase">Источники</span>
      <div className="flex flex-wrap gap-1.5">
        {sources.map((source) => {
          const Icon = sourceIcon[source.kind]
          return (
            <div
              key={source.id}
              className="flex items-center gap-1.5 rounded-lg bg-background/70 px-2 py-1.5 text-left"
            >
              <Icon className="size-3 shrink-0 text-subtle" />
              <span>
                <span className="block text-[0.6875rem] leading-tight text-foreground">{source.label}</span>
                <span className="block text-[0.625rem] leading-tight text-subtle">{source.detail}</span>
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function ConversationView({ conversation, onBack, onOpenContext }: { conversation: Conversation; onBack: () => void; onOpenContext: () => void }) {
  const [draft, setDraft] = useState("")
  const [localMessages, setLocalMessages] = useState<Record<string, Message[]>>({})
  const [notice, setNotice] = useState<string | null>(null)
  const { getPreference, setPreference } = useModels()
  const preferenceId = `chat-${conversation.id}`

  return (
    <section className="flex h-full min-h-0 flex-col bg-background" aria-label={conversation.title}>
      <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border px-3 md:px-4">
        <button type="button" onClick={onBack} aria-label="К списку чатов" className="grid size-8 place-items-center rounded-lg text-muted-foreground hover:bg-elevated hover:text-foreground md:hidden"><ArrowLeft className="size-4" /></button>
        <div className="min-w-0 flex-1"><h2 className="truncate text-[0.8125rem] font-semibold text-foreground">{conversation.title}</h2><p className="text-[0.625rem] text-subtle">Hermes · рабочий контекст</p></div>
        <button type="button" onClick={onOpenContext} aria-label="Открыть контекст" className="flex h-8 items-center gap-1.5 rounded-lg px-2 text-xs text-muted-foreground transition-colors hover:bg-elevated hover:text-foreground xl:hidden"><PanelRight className="size-3.5" /><span className="hidden sm:inline">Контекст</span></button>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex w-full max-w-[760px] flex-col gap-6 px-4 py-6 md:px-8 md:py-8">
          {conversation.codex ? (
            <div className="flex items-start gap-3 rounded-xl bg-elevated/70 p-3">
              <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-surface text-muted-foreground"><Terminal className="size-3.5" /></span>
              <div className="min-w-0 flex-1"><p className="text-xs text-foreground"><span className="font-medium">Codex</span> {conversation.codex.status.toLowerCase()} задачу <span className="text-subtle">· {conversation.codex.elapsed}</span></p><p className="mt-1 text-[0.6875rem] text-subtle">{conversation.codex.lastStep}</p></div>
              <button type="button" onClick={() => setNotice("Остановка станет доступна после подключения Codex.")} className="text-[0.6875rem] text-subtle transition-colors hover:text-danger">Остановить</button>
            </div>
          ) : null}

          {[...conversation.messages, ...(localMessages[conversation.id] ?? [])].map((message) => {
            const meta = actorMeta[message.actor]
            const Icon = meta.icon
            const mine = message.actor === "me"
            return (
              <article key={message.id} className="flex gap-3">
                <span className={cn("mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg", meta.avatar)}>
                  <Icon className="size-3.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex items-baseline gap-2">
                    <span className="text-[0.75rem] font-semibold text-foreground">{meta.label}</span>
                    <span className="text-[0.625rem] text-subtle/80 tabular-nums">{message.at}</span>
                  </div>
                  {/* Author + surface carry the distinction — no colored bubbles. */}
                  <div
                    className={cn(
                      "text-[0.8125rem] leading-relaxed text-foreground/90",
                      mine ? "pr-2" : "rounded-xl bg-surface px-3.5 py-3",
                    )}
                  >
                    <p className="text-pretty">{message.text}</p>
                    {message.sources ? <Sources sources={message.sources} /> : null}
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </div>

      <footer className="shrink-0 border-t border-border bg-background px-3 py-3 md:px-6">
  <div className="mx-auto mb-2 max-w-[760px] rounded-xl bg-elevated/60 p-2">
  <ModelControls compact value={getPreference(preferenceId)} onChange={(value) => setPreference(preferenceId, value)} />
  </div>
        {notice ? <div role="status" className="mx-auto mb-2 max-w-[760px] rounded-lg bg-brand-muted px-3 py-2 text-xs text-brand">{notice}</div> : null}
        <form onSubmit={(event) => {
          event.preventDefault()
          const text = draft.trim()
          if (!text) return
          const message: Message = { id: `local-${Date.now()}`, actor: "me", text, at: "Сейчас" }
          setLocalMessages((current) => ({ ...current, [conversation.id]: [...(current[conversation.id] ?? []), message] }))
          setDraft("")
          setNotice("Сообщение добавлено локально. Ответ появится после подключения Hermes.")
        }} className="mx-auto flex max-w-[760px] items-end gap-2 rounded-xl bg-elevated p-2 focus-within:ring-2 focus-within:ring-ring/50">
          <button type="button" onClick={() => setNotice("Вложения станут доступны после подключения хранилища.")} aria-label="Прикрепить файл" className="grid size-8 shrink-0 place-items-center rounded-lg text-subtle hover:bg-surface hover:text-foreground"><Paperclip className="size-4" /></button>
          <label className="min-w-0 flex-1"><span className="sr-only">Сообщение</span><textarea value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing && event.keyCode !== 229) { event.preventDefault(); event.currentTarget.form?.requestSubmit() } }} rows={1} placeholder="Сообщение Hermes…" className="max-h-32 min-h-8 w-full resize-none bg-transparent py-1.5 text-[0.8125rem] text-foreground outline-none placeholder:text-subtle" /></label>
          <button type="submit" disabled={!draft.trim()} aria-label="Отправить" className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand text-brand-foreground transition-opacity disabled:opacity-30"><ArrowUp className="size-4" /></button>
        </form>
      </footer>
    </section>
  )
}
