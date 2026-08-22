import { MessageSquarePlus, Search } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Conversation } from "@/lib/conversations-data"

export function ConversationList({
  conversations,
  selectedId,
  query,
  onQueryChange,
  onSelect,
}: {
  conversations: Conversation[]
  selectedId: string
  query: string
  onQueryChange: (value: string) => void
  onSelect: (id: string) => void
}) {
  return (
    <aside className="flex h-full min-h-0 flex-col border-r border-border bg-background" aria-label="Список чатов">
      <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border px-4">
        <div>
          <h1 className="text-sm font-semibold text-foreground">Чаты</h1>
          <p className="text-[0.6875rem] text-subtle">{conversations.length} разговора</p>
        </div>
        <button type="button" aria-label="Новый чат" className="grid size-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-elevated hover:text-foreground">
          <MessageSquarePlus className="size-4" />
        </button>
      </header>

      <div className="p-3">
        <label className="flex h-8 items-center gap-2 rounded-lg bg-elevated px-2.5 text-subtle focus-within:ring-2 focus-within:ring-ring/50">
          <Search className="size-3.5" />
          <span className="sr-only">Поиск чатов</span>
          <input value={query} onChange={(event) => onQueryChange(event.target.value)} placeholder="Найти разговор" className="min-w-0 flex-1 bg-transparent text-xs text-foreground outline-none placeholder:text-subtle" />
        </label>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-3">
        {conversations.map((conversation) => {
          const selected = conversation.id === selectedId
          return (
            <button
              key={conversation.id}
              type="button"
              onClick={() => onSelect(conversation.id)}
              className={cn(
                "flex w-full flex-col gap-1 rounded-lg px-3 py-3 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
                selected ? "bg-elevated text-foreground" : "text-muted-foreground hover:bg-surface hover:text-foreground",
              )}
            >
              <span className="flex w-full items-baseline gap-2">
                <span className="min-w-0 flex-1 truncate text-[0.8125rem] font-medium">{conversation.title}</span>
                <span className="shrink-0 text-[0.625rem] font-normal text-subtle">{conversation.updatedAt}</span>
              </span>
              <span className="flex w-full items-start gap-2">
                <span className="line-clamp-2 min-w-0 flex-1 text-[0.6875rem] leading-relaxed text-subtle">{conversation.preview}</span>
                {conversation.unread ? <span className="mt-1 grid min-w-4 place-items-center rounded-full bg-brand px-1 text-[0.625rem] font-semibold text-brand-foreground">{conversation.unread}</span> : null}
              </span>
            </button>
          )
        })}
      </div>
    </aside>
  )
}
