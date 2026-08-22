import {
  Activity,
  Bot,
  Brain,
  CalendarDays,
  FolderKanban,
  ListChecks,
  MessageSquare,
  Settings,
  Terminal,
  Zap,
  type LucideIcon,
} from "lucide-react"

export type NavItem = {
  id: string
  label: string
  icon: LucideIcon
  badge?: string
  /** Only implemented sections navigate. The rest are visible but inert. */
  href?: string
}

export const primaryNav: NavItem[] = [
  { id: "today", label: "Сегодня", icon: CalendarDays, badge: "3", href: "/" },
  { id: "chats", label: "Чаты", icon: MessageSquare },
  { id: "projects", label: "Проекты", icon: FolderKanban, href: "/projects" },
  { id: "tasks", label: "Задачи", icon: ListChecks, badge: "12", href: "/tasks" },
  { id: "codex", label: "Codex", icon: Terminal },
  { id: "memory", label: "Память", icon: Brain },
  { id: "automations", label: "Автоматизации", icon: Zap },
]

export const secondaryNav: NavItem[] = [
  { id: "system", label: "Система", icon: Activity },
  { id: "settings", label: "Настройки", icon: Settings },
]

export const mobileNav: NavItem[] = [
  { id: "today", label: "Сегодня", icon: CalendarDays, href: "/" },
  { id: "projects", label: "Проекты", icon: FolderKanban, href: "/projects" },
  { id: "tasks", label: "Задачи", icon: ListChecks, href: "/tasks" },
  { id: "hermes", label: "Hermes", icon: Bot },
]

const allNav = [...primaryNav, ...secondaryNav]

/** Maps the current pathname onto a nav id so the shell needs no props. */
export function activeNavId(pathname: string): string {
  if (pathname.startsWith("/projects")) return "projects"
  const match = allNav.find((item) => item.href && item.href !== "/" && pathname.startsWith(item.href))
  return match?.id ?? "today"
}

export function navLabel(id: string): string {
  return allNav.find((item) => item.id === id)?.label ?? "Сегодня"
}
