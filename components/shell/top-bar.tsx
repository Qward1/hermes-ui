"use client"

import { Bell, Search, Sparkles } from "lucide-react"

export function TopBar({ title }: { title: string }) {
  return (
    <header className="sticky top-0 z-20 flex h-[58px] shrink-0 items-center gap-3 bg-background/90 px-4 backdrop-blur-sm md:px-6">
      <div className="flex min-w-0 items-center gap-2">
        <span className="truncate text-sm font-medium md:hidden">Hermes</span>
        <h1 className="hidden truncate text-sm font-medium text-foreground md:inline">{title}</h1>
      </div>

      <button
        type="button"
        className="ml-auto hidden h-8 w-full max-w-[300px] items-center gap-2 rounded-lg bg-surface px-2.5 text-left text-[0.8125rem] text-subtle transition-colors hover:bg-elevated hover:text-muted-foreground md:flex"
      >
        <Search className="size-3.5" />
        <span className="flex-1 truncate">Поиск или команда…</span>
        <kbd className="text-[0.6875rem] text-subtle/70">⌘K</kbd>
      </button>

      <div className="ml-auto flex items-center gap-1.5 md:ml-0">
        <button
          type="button"
          aria-label="Поиск или команда"
          className="grid size-8 place-items-center rounded-md text-subtle transition-colors hover:bg-accent hover:text-foreground md:hidden"
        >
          <Search className="size-4" />
        </button>

        <button
          type="button"
          className="hidden h-8 items-center gap-1.5 rounded-lg bg-brand-muted px-2.5 text-[0.8125rem] font-medium text-brand transition-colors hover:bg-brand/20 sm:flex"
        >
          <Sparkles className="size-3.5" />
          Спросить Hermes
        </button>

        <button
          type="button"
          aria-label="Уведомления: 2 новых"
          className="relative grid size-8 place-items-center rounded-md text-subtle transition-colors hover:bg-accent hover:text-foreground"
        >
          <Bell className="size-4" />
          <span aria-hidden className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-brand" />
        </button>
      </div>
    </header>
  )
}
