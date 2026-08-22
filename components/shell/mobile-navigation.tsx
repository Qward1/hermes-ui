"use client"

import Link from "next/link"
import { Plus } from "lucide-react"
import { cn } from "@/lib/utils"
import { mobileNav, type NavItem } from "@/lib/navigation"

export function MobileNavigation({ activeId }: { activeId: string }) {
  const left = mobileNav.slice(0, 2)
  const right = mobileNav.slice(2)

  return (
    <nav
      aria-label="Мобильная навигация"
      className="fixed inset-x-0 bottom-0 z-30 flex items-stretch bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      {left.map((item) => (
        <NavButton key={item.id} item={item} active={item.id === activeId} />
      ))}

      <div className="flex w-16 shrink-0 items-center justify-center">
        <button
          type="button"
          aria-label="Быстрое действие"
          className="grid size-10 place-items-center rounded-full bg-brand text-brand-foreground transition-opacity active:opacity-80"
        >
          <Plus className="size-5" />
        </button>
      </div>

      {right.map((item) => (
        <NavButton key={item.id} item={item} active={item.id === activeId} />
      ))}
    </nav>
  )
}

function NavButton({ item, active }: { item: NavItem; active: boolean }) {
  const Icon = item.icon
  const className = cn(
    "flex min-h-14 flex-1 flex-col items-center justify-center gap-1 py-2 text-[0.6875rem] transition-colors",
    active ? "text-foreground" : "text-subtle",
  )

  const content = (
    <>
      <Icon className={cn("size-5", active && "text-brand")} />
      <span className="truncate">{item.label}</span>
    </>
  )

  if (!item.href) {
    return (
      <button type="button" className={className}>
        {content}
      </button>
    )
  }

  return (
    <Link href={item.href} aria-current={active ? "page" : undefined} className={className}>
      {content}
    </Link>
  )
}
