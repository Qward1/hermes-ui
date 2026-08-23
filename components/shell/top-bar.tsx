"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { Bell, Check, Search, Sparkles, X } from "lucide-react"
import { useTasks } from "@/components/tasks/tasks-store"
import { services } from "@/data/services"

const projects = services.projects.list()
const conversations = services.chats.list()
const agents = services.agents.list()
const skills = services.skills.listSkills()
const codexJobs = services.codex.listJobs()

const initialNotifications = [
  { id: "overdue", title: "Просрочена задача", detail: "Проверить migration scripts", href: "/tasks?task=t-04" },
  { id: "codex", title: "Codex завершил работу", detail: "Auth gateway готов к review", href: "/codex/job-001" },
  { id: "reminder", title: "Напоминание", detail: "Согласовать окно релиза сегодня", href: "/projects/contact-center" },
  { id: "system", title: "Системное предупреждение", detail: "Один источник памяти требует внимания", href: "/system" },
]

type SearchItem = { id: string; label: string; detail: string; href: string }

export function TopBar({ title }: { title: string }) {
  const router = useRouter()
  const { tasks } = useTasks()
  const [commandOpen, setCommandOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [askOpen, setAskOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [dismissed, setDismissed] = useState<string[]>([])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        setCommandOpen(true)
      }
      if (event.key === "Escape") {
        setCommandOpen(false)
        setNotificationsOpen(false)
        setAskOpen(false)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  const items = useMemo<SearchItem[]>(() => [
    ...projects.map((project) => ({ id: `project-${project.slug}`, label: project.name, detail: "Проект", href: `/projects/${project.slug}` })),
    ...tasks.map((task) => ({ id: `task-${task.id}`, label: task.title, detail: `Задача · ${task.projectName}`, href: `/tasks?task=${task.id}` })),
    ...conversations.map((conversation) => ({ id: `chat-${conversation.id}`, label: conversation.title, detail: "Чат", href: `/chats?conversation=${conversation.id}` })),
    ...agents.map((agent) => ({ id: `agent-${agent.id}`, label: agent.name, detail: `Агент · ${agent.role}`, href: `/agents/${agent.id}` })),
    ...skills.map((skill) => ({ id: `skill-${skill.id}`, label: skill.name, detail: "Навык", href: "/skills" })),
    ...codexJobs.map((job) => ({ id: `job-${job.id}`, label: job.title, detail: `Codex · ${job.projectName}`, href: `/codex/${job.id}` })),
  ], [tasks])

  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return (normalized ? items.filter((item) => `${item.label} ${item.detail}`.toLowerCase().includes(normalized)) : items).slice(0, 10)
  }, [items, query])
  const notifications = initialNotifications.filter((item) => !dismissed.includes(item.id))

  const navigate = (href: string) => {
    setCommandOpen(false)
    setNotificationsOpen(false)
    setQuery("")
    router.push(href)
  }

  return (
    <>
      <header className="sticky top-0 z-20 flex h-[58px] shrink-0 items-center gap-3 bg-background/90 px-4 backdrop-blur-sm md:px-6">
        <div className="flex min-w-0 items-center gap-2">
          <span className="truncate text-sm font-medium md:hidden">Hermes</span>
          <h1 className="hidden truncate text-sm font-medium text-foreground md:inline">{title}</h1>
        </div>

        <button type="button" onClick={() => setCommandOpen(true)} className="ml-auto hidden h-8 w-full max-w-[300px] items-center gap-2 rounded-lg bg-surface px-2.5 text-left text-[0.8125rem] text-subtle transition-colors hover:bg-elevated hover:text-muted-foreground md:flex">
          <Search className="size-3.5" /><span className="flex-1 truncate">Поиск или команда…</span><kbd className="text-[0.6875rem] text-subtle/70">⌘K</kbd>
        </button>

        <div className="ml-auto flex items-center gap-1.5 md:ml-0">
          <button type="button" onClick={() => setCommandOpen(true)} aria-label="Поиск или команда" className="grid size-8 place-items-center rounded-md text-subtle transition-colors hover:bg-accent hover:text-foreground md:hidden"><Search className="size-4" /></button>
          <button type="button" onClick={() => setAskOpen(true)} className="hidden h-8 items-center gap-1.5 rounded-lg bg-brand-muted px-2.5 text-[0.8125rem] font-medium text-brand transition-colors hover:bg-brand/20 sm:flex"><Sparkles className="size-3.5" />Спросить Hermes</button>
          <button type="button" onClick={() => setNotificationsOpen((value) => !value)} aria-expanded={notificationsOpen} aria-label={`Уведомления: ${notifications.length} новых`} className="relative grid size-8 place-items-center rounded-md text-subtle transition-colors hover:bg-accent hover:text-foreground">
            <Bell className="size-4" />{notifications.length ? <span aria-hidden className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-brand" /> : null}
          </button>
        </div>
      </header>

      {notificationsOpen ? (
        <div className="fixed top-14 right-3 z-50 w-[min(360px,calc(100vw-24px))] rounded-xl border border-border bg-surface p-2 shadow-xl shadow-black/30" role="dialog" aria-label="Уведомления">
          <div className="flex items-center justify-between gap-3 px-2 py-1.5"><h2 className="text-sm font-semibold">Уведомления</h2><button type="button" onClick={() => setDismissed(initialNotifications.map((item) => item.id))} className="text-xs text-subtle hover:text-foreground">Прочитать все</button></div>
          <div className="flex flex-col gap-1">
            {notifications.length ? notifications.map((item) => (
              <div key={item.id} className="flex items-start gap-2 rounded-lg px-2 py-2.5 hover:bg-elevated">
                <button type="button" onClick={() => navigate(item.href)} className="min-w-0 flex-1 text-left"><span className="block text-[0.8125rem] font-medium text-foreground">{item.title}</span><span className="mt-0.5 block text-xs leading-relaxed text-subtle">{item.detail}</span></button>
                <button type="button" onClick={() => setDismissed((current) => [...current, item.id])} aria-label={`Убрать: ${item.title}`} className="grid size-7 shrink-0 place-items-center rounded-md text-subtle hover:bg-accent hover:text-foreground"><X className="size-3.5" /></button>
              </div>
            )) : <p className="px-3 py-8 text-center text-sm text-subtle">Новых уведомлений нет</p>}
          </div>
        </div>
      ) : null}

      {commandOpen ? (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-background/75 px-3 pt-[10vh] backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget) setCommandOpen(false) }}>
          <section role="dialog" aria-modal="true" aria-labelledby="command-title" className="flex max-h-[72dvh] w-full max-w-[600px] flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-2xl shadow-black/40">
            <h2 id="command-title" className="sr-only">Поиск и команды</h2>
            <div className="flex items-center gap-2 border-b border-border px-3"><Search className="size-4 text-subtle" /><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Проекты, задачи, агенты, чаты…" className="h-12 min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-subtle" /><kbd className="text-xs text-subtle">Esc</kbd></div>
            <div className="min-h-0 overflow-y-auto p-2">
              {results.length ? results.map((item) => <button key={item.id} type="button" onClick={() => navigate(item.href)} className="flex w-full items-center justify-between gap-4 rounded-lg px-3 py-2.5 text-left hover:bg-elevated focus-visible:bg-elevated focus-visible:outline-none"><span className="min-w-0 truncate text-sm text-foreground">{item.label}</span><span className="shrink-0 text-xs text-subtle">{item.detail}</span></button>) : <p className="px-3 py-10 text-center text-sm text-subtle">Ничего не найдено</p>}
            </div>
          </section>
        </div>
      ) : null}

      {askOpen ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-background/75 p-3 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget) setAskOpen(false) }}>
          <section role="dialog" aria-modal="true" aria-labelledby="ask-title" className="w-full max-w-[460px] rounded-xl border border-border bg-surface p-5 shadow-2xl shadow-black/40">
            <div className="flex items-start justify-between gap-3"><div className="flex flex-col gap-1"><h2 id="ask-title" className="text-sm font-semibold">Спросить Hermes</h2><p className="text-xs leading-relaxed text-subtle">Продолжите в чатах — Hermes не будет имитировать ответ без подключения.</p></div><button type="button" onClick={() => setAskOpen(false)} aria-label="Закрыть" className="grid size-8 place-items-center rounded-md text-subtle hover:bg-accent hover:text-foreground"><X className="size-4" /></button></div>
            <button type="button" onClick={() => { setAskOpen(false); router.push("/chats") }} className="mt-5 flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-brand text-sm font-medium text-brand-foreground hover:opacity-90"><Check className="size-4" />Перейти в чаты</button>
          </section>
        </div>
      ) : null}
    </>
  )
}
