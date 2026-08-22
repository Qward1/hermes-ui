import {
  Activity,
  Bot,
  Brain,
  CalendarDays,
  FolderKanban,
  ListChecks,
  MessageSquare,
  Settings,
  Sparkles,
  Terminal,
  Zap,
  type LucideIcon,
} from "lucide-react"
import { taskCounts } from "@/lib/tasks-data"

export type NavItem = {
  id: string
  label: string
  icon: LucideIcon
  badge?: string
  /** Only implemented sections navigate. The rest are visible but inert. */
  href?: string
}

export const primaryNav: NavItem[] = [
  { id: "today", label: "Сегодня", icon: CalendarDays, badge: String(taskCounts.myToday), href: "/" },
  { id: "chats", label: "Чаты", icon: MessageSquare, href: "/chats" },
  { id: "projects", label: "Проекты", icon: FolderKanban, href: "/projects" },
  { id: "tasks", label: "Задачи", icon: ListChecks, badge: String(taskCounts.active), href: "/tasks" },
  { id: "agents", label: "Агенты", icon: Bot, href: "/agents" },
  { id: "skills", label: "Навыки", icon: Sparkles, href: "/skills" },
  { id: "codex", label: "Codex", icon: Terminal, href: "/codex" },
  { id: "memory", label: "Память", icon: Brain, href: "/memory" },
  { id: "automations", label: "Автоматизации", icon: Zap, href: "/automations" },
]

export const secondaryNav: NavItem[] = [
  { id: "system", label: "Система", icon: Activity, href: "/system" },
  { id: "settings", label: "Настройки", icon: Settings, href: "/settings" },
]

export const mobileNav: NavItem[] = [
  { id: "today", label: "Сегодня", icon: CalendarDays, href: "/" },
  { id: "projects", label: "Проекты", icon: FolderKanban, href: "/projects" },
  { id: "tasks", label: "Задачи", icon: ListChecks, href: "/tasks" },
  { id: "chats", label: "Чаты", icon: MessageSquare, href: "/chats" },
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
