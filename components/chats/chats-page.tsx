"use client"

import { useMemo, useState } from "react"
import { ConversationList } from "@/components/chats/conversation-list"
import { ConversationView } from "@/components/chats/conversation-view"
import { ContextPanel } from "@/components/chats/context-panel"
import { services } from "@/data/services"

export function ChatsPage({ linkedConversationId }: { linkedConversationId?: string }) {
  const conversations = services.chats.list()
  const initialId = linkedConversationId && conversations.some((item) => item.id === linkedConversationId) ? linkedConversationId : conversations[0].id
  const [selectedId, setSelectedId] = useState(initialId)
  const [query, setQuery] = useState("")
  const [mobileConversationOpen, setMobileConversationOpen] = useState(false)
  const [contextOpen, setContextOpen] = useState(false)

  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase("ru")
    if (!term) return conversations
    return conversations.filter((conversation) => `${conversation.title} ${conversation.preview}`.toLocaleLowerCase("ru").includes(term))
  }, [query])
  const selected = conversations.find((conversation) => conversation.id === selectedId) ?? conversations[0]

  const selectConversation = (id: string) => {
    setSelectedId(id)
    setMobileConversationOpen(true)
  }

  return (
    <div className="h-full min-h-0 md:grid md:grid-cols-[280px_minmax(0,1fr)] xl:grid-cols-[280px_minmax(0,1fr)_300px]">
      <div className={mobileConversationOpen ? "hidden md:block" : "h-full"}>
        <ConversationList conversations={filtered} selectedId={selected.id} query={query} onQueryChange={setQuery} onSelect={selectConversation} />
      </div>
      <div className={mobileConversationOpen ? "h-full" : "hidden h-full md:block"}>
        <ConversationView conversation={selected} onBack={() => setMobileConversationOpen(false)} onOpenContext={() => setContextOpen(true)} />
      </div>
      <div className="hidden h-full xl:block"><ContextPanel conversation={selected} /></div>
      {contextOpen ? <ContextPanel conversation={selected} mobile onClose={() => setContextOpen(false)} /> : null}
    </div>
  )
}
