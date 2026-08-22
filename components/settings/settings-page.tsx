"use client"

import { useEffect, useRef, useState } from "react"
import { Check, ChevronLeft, ChevronRight, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { ModelsSettings } from "@/components/settings/models-settings"
import {
  AutomationSettings,
  CodexSettings,
  DataSettings,
  GeneralSettings,
  HermesSettings,
  MemorySettings,
  NotificationSettings,
  TelegramSettings,
  type SectionProps,
} from "@/components/settings/settings-sections"
import { dataSources, defaultSettings, sourceStateLabel, type UserSettings } from "@/lib/system-data"

const sections = [
  { id: "general", label: "Общие", Component: GeneralSettings },
  { id: "hermes", label: "Hermes", Component: HermesSettings },
  { id: "models", label: "Модели", Component: ModelsSettings },
  { id: "telegram", label: "Telegram", Component: TelegramSettings },
  { id: "notifications", label: "Уведомления", Component: NotificationSettings },
  { id: "memory", label: "Память", Component: MemorySettings },
  { id: "codex", label: "Codex", Component: CodexSettings },
  { id: "automations", label: "Автоматизации", Component: AutomationSettings },
  { id: "data", label: "Данные", Component: DataSettings },
] as const

type SectionId = (typeof sections)[number]["id"]

/** Auto-save confirmation, matching the app's quiet feedback style. */
function SavedBadge({ visible }: { visible: boolean }) {
  return (
    <span
      role="status"
      aria-live="polite"
      className={cn(
        "inline-flex items-center gap-1.5 text-[0.75rem] text-success transition-opacity",
        visible ? "opacity-100" : "opacity-0",
      )}
    >
      <Check className="size-3.5" aria-hidden />
      {visible ? "Сохранено" : ""}
    </span>
  )
}

function SourcesSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [openId, setOpenId] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <>
      <button
        type="button"
        aria-label="Закрыть источники"
        onClick={onClose}
        className="fixed inset-0 z-40 bg-background/70 md:bg-background/40"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Источники данных"
        className="fixed inset-0 z-50 flex flex-col bg-surface md:inset-y-0 md:right-0 md:left-auto md:w-[400px] md:border-l md:border-border"
      >
        <header className="flex shrink-0 items-start gap-3 px-4 pt-4 pb-3 md:px-5">
          <h2 className="flex-1 text-[0.9375rem] font-semibold">Источники данных</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="grid size-9 shrink-0 place-items-center rounded-lg text-subtle transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60 md:size-8"
          >
            <X className="size-4" />
          </button>
        </header>

        <div className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto px-4 pb-8 md:px-5">
          {dataSources.map((source) => {
            const expanded = openId === source.id
            return (
              <div key={source.id} className="border-b border-border/60 last:border-b-0">
                <button
                  type="button"
                  onClick={() => setOpenId(expanded ? null : source.id)}
                  aria-expanded={expanded}
                  className="flex w-full items-center gap-3 rounded-lg px-2 py-3 text-left transition-colors outline-none hover:bg-elevated/60 focus-visible:ring-2 focus-visible:ring-ring/60"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[0.8125rem] text-foreground">{source.name}</span>
                    <span className="mt-0.5 block text-[0.6875rem] text-subtle">{sourceStateLabel[source.state]}</span>
                  </span>
                  <ChevronRight
                    className={cn("size-3.5 shrink-0 text-subtle transition-transform", expanded && "rotate-90")}
                    aria-hidden
                  />
                </button>
                {expanded && source.facts ? (
                  <dl className="mb-2 flex flex-col gap-2 rounded-lg bg-elevated/60 p-3">
                    {source.facts.map((fact) => (
                      <div key={fact.label} className="flex items-baseline justify-between gap-4">
                        <dt className="text-[0.6875rem] text-subtle">{fact.label}</dt>
                        <dd className="text-right text-[0.75rem] text-muted-foreground">{fact.value}</dd>
                      </div>
                    ))}
                    {source.note ? (
                      <p className="text-[0.6875rem] leading-relaxed text-subtle">{source.note}</p>
                    ) : null}
                  </dl>
                ) : null}
              </div>
            )
          })}
        </div>
      </aside>
    </>
  )
}

export function SettingsPage() {
  const [settings, setSettings] = useState<UserSettings>(defaultSettings)
  const [active, setActive] = useState<SectionId>("general")
  /** Mobile drills into one section at a time; desktop scrolls the full list. */
  const [mobileSection, setMobileSection] = useState<SectionId | null>(null)
  const [saved, setSaved] = useState(false)
  const [sourcesOpen, setSourcesOpen] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])

  /** Desktop nav follows the section currently nearest the top of the viewport. */
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
        if (visible) setActive(visible.target.id as SectionId)
      },
      { rootMargin: "0px 0px -70% 0px" },
    )
    for (const section of sections) {
      const node = document.getElementById(section.id)
      if (node) observer.observe(node)
    }
    return () => observer.disconnect()
  }, [mobileSection])

  const set: SectionProps["set"] = (key, value) => {
    setSettings((current) => ({ ...current, [key]: value }))
    setSaved(true)
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setSaved(false), 1800)
  }

  const props: SectionProps = { settings, set, onOpenSources: () => setSourcesOpen(true) }
  const current = sections.find((section) => section.id === mobileSection)

  return (
    <>
      {/* Mobile: grouped list, then a dedicated view per section. */}
      <div className="md:hidden">
        {current ? (
          <div className="flex flex-col gap-5 px-4 py-5">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setMobileSection(null)}
                className="-ml-2 flex items-center gap-1 rounded-lg px-2 py-1.5 text-[0.8125rem] text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60"
              >
                <ChevronLeft className="size-4" aria-hidden />
                Настройки
              </button>
              <SavedBadge visible={saved} />
            </div>
            <current.Component {...props} />
          </div>
        ) : (
          <div className="flex flex-col gap-5 px-4 py-6">
            <header className="flex flex-col gap-1">
              <h1 className="text-[1.375rem] font-semibold tracking-tight">Настройки</h1>
              <p className="text-[0.8125rem] text-muted-foreground">Поведение Hermes и интерфейса</p>
            </header>
            <ul className="flex flex-col divide-y divide-border/60">
              {sections.map((section) => (
                <li key={section.id}>
                  <button
                    type="button"
                    onClick={() => setMobileSection(section.id)}
                    className="flex w-full items-center gap-3 rounded-lg px-2.5 py-3.5 text-left transition-colors outline-none hover:bg-surface focus-visible:ring-2 focus-visible:ring-ring/60"
                  >
                    <span className="flex-1 text-[0.8125rem] text-foreground">{section.label}</span>
                    <ChevronRight className="size-3.5 shrink-0 text-subtle" aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Desktop: secondary section nav plus the full scrolling page. */}
      <div className="mx-auto hidden w-full max-w-[1180px] gap-10 px-8 py-8 md:flex">
        <nav aria-label="Разделы настроек" className="w-[168px] shrink-0">
          <div className="sticky top-0 flex flex-col gap-0.5">
            {sections.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                onClick={() => setActive(section.id)}
                aria-current={active === section.id ? "true" : undefined}
                className={cn(
                  "rounded-lg px-2.5 py-1.5 text-[0.8125rem] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
                  active === section.id
                    ? "bg-accent font-medium text-foreground"
                    : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
                )}
              >
                {section.label}
              </a>
            ))}
          </div>
        </nav>

        <div className="flex min-w-0 flex-1 flex-col gap-9">
          <header className="flex items-start justify-between gap-4">
            <div className="flex flex-col gap-1">
              <h1 className="text-[1.375rem] font-semibold tracking-tight">Настройки</h1>
              <p className="text-[0.8125rem] text-muted-foreground">Поведение Hermes и интерфейса</p>
            </div>
            <SavedBadge visible={saved} />
          </header>

          {sections.map((section) => (
            <section.Component key={section.id} {...props} />
          ))}
        </div>
      </div>

      <SourcesSheet open={sourcesOpen} onClose={() => setSourcesOpen(false)} />
    </>
  )
}
