"use client"

import Link from "next/link"
import { PanelLeft } from "lucide-react"
import { cn } from "@/lib/utils"
import { primaryNav, secondaryNav, type NavItem } from "@/lib/navigation"

function NavRow({ item, active, collapsed }: { item: NavItem; active: boolean; collapsed: boolean }) {
  const Icon = item.icon

  const className = cn(
    "group flex h-8 w-full items-center gap-2.5 rounded-lg px-2 text-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
    collapsed && "justify-center px-0",
    active ? "bg-accent font-medium text-foreground" : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
  )

  const content = (
    <>
      <Icon className={cn("size-4 shrink-0", active ? "text-brand" : "text-subtle group-hover:text-foreground")} />
      {!collapsed ? (
        <>
          <span className="truncate">{item.label}</span>
          {item.badge ? <span className="ml-auto text-[0.6875rem] text-subtle tabular-nums">{item.badge}</span> : null}
        </>
      ) : null}
    </>
  )

  return (
    <li>
      {item.href ? (
        <Link
          href={item.href}
          aria-current={active ? "page" : undefined}
          title={collapsed ? item.label : undefined}
          className={className}
        >
          {content}
        </Link>
      ) : (
        <button type="button" title={collapsed ? item.label : undefined} className={className}>
          {content}
        </button>
      )}
    </li>
  )
}

export function Sidebar({
  collapsed,
  onToggle,
  activeId,
  className,
}: {
  collapsed: boolean
  onToggle: () => void
  activeId: string
  className?: string
}) {
  return (
    <aside className={cn("flex h-full flex-col bg-sidebar", collapsed ? "w-[60px]" : "w-[236px]", className)}>
      <div className={cn("flex h-[58px] items-center gap-2 px-3", collapsed && "justify-center px-0")}>
        {!collapsed ? (
          <span className="flex items-center gap-2 px-1 text-[0.9375rem] font-semibold tracking-tight">
            <span aria-hidden className="size-1.5 rotate-45 bg-brand" />
            Hermes
          </span>
        ) : null}
        <button
          type="button"
          onClick={onToggle}
          aria-label={collapsed ? "Развернуть меню" : "Свернуть меню"}
          className="ml-auto grid size-7 place-items-center rounded-md text-subtle transition-colors hover:bg-accent hover:text-foreground"
        >
          <PanelLeft className="size-4" />
        </button>
      </div>

      <nav className="flex flex-1 flex-col px-2.5 pt-1" aria-label="Основная навигация">
        <ul className="flex flex-col gap-0.5">
          {primaryNav.map((item) => (
            <NavRow key={item.id} item={item} active={item.id === activeId} collapsed={collapsed} />
          ))}
        </ul>

        <ul className="mt-6 flex flex-col gap-0.5">
          {secondaryNav.map((item) => (
            <NavRow key={item.id} item={item} active={item.id === activeId} collapsed={collapsed} />
          ))}
        </ul>
      </nav>

      <div className={cn("p-2.5", collapsed && "px-0")}>
        <button
          type="button"
          className={cn(
            "flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-accent",
            collapsed && "justify-center px-0",
          )}
          title={collapsed ? "Артём Ковалёв" : undefined}
        >
          <span className="grid size-6 shrink-0 place-items-center rounded-full bg-brand-muted text-[0.6875rem] font-medium text-brand">
            АК
          </span>
          {!collapsed ? (
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[0.8125rem] leading-tight font-medium">Артём Ковалёв</span>
              <span className="block truncate text-[0.6875rem] text-subtle">Личное пространство</span>
            </span>
          ) : null}
        </button>
      </div>
    </aside>
  )
}
