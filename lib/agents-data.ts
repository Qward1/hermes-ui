import { projects } from "@/lib/projects-data"

/** Maps onto a future Hermes Profile. Kept flat and free of profile internals. */
export type AgentStatus = "working" | "idle" | "disabled"

export type AgentModel = "Auto" | "Codex" | "Claude" | "GPT"

export type AgentTool = "Files" | "Terminal" | "Kanban" | "Web" | "Codex" | "Memory"

export type AgentRun = {
  id: string
  title: string
  project?: string
  /** Only real outcomes — no synthetic progress percentages. */
  outcome: "done" | "failed" | "stopped"
  finishedAt: string
}

export type AgentWork = {
  title: string
  projectSlug?: string
  elapsed: string
  lastStep: string
}

export type Agent = {
  id: string
  name: string
  /** Short role line shown in the list. */
  role: string
  /** Fuller purpose shown on the detail page. */
  purpose: string
  status: AgentStatus
  model: AgentModel
  /** Empty means every project is in scope. */
  projectSlugs: string[]
  tools: AgentTool[]
  skills: string[]
  current?: AgentWork
  lastActiveAt?: string
  tasksToday: number
  tokensToday: string
  history: AgentRun[]
  /** Hermes itself is the orchestrator, so it cannot be switched off. */
  locked?: boolean
}

export const agentStatusLabel: Record<AgentStatus, string> = {
  working: "Работает",
  idle: "Свободен",
  disabled: "Отключён",
}

export const availableTools: AgentTool[] = ["Files", "Terminal", "Kanban", "Web", "Codex", "Memory"]

export const availableSkills = [
  "planning",
  "analysis",
  "requirements",
  "research",
  "summarize",
  "implementation",
  "codex",
  "refactor",
  "testing",
  "pytest",
  "code-review",
  "regression",
]

export const availableModels: AgentModel[] = ["Auto", "Codex", "Claude", "GPT"]

export const agents: Agent[] = [
  {
    id: "hermes",
    name: "Hermes",
    role: "Главный orchestrator",
    purpose:
      "Принимает запросы, распределяет работу между агентами и собирает результат. Сам решает, кого из агентов подключить к задаче.",
    status: "working",
    model: "Auto",
    projectSlugs: [],
    tools: ["Files", "Kanban", "Web", "Codex", "Memory"],
    skills: ["planning", "analysis", "summarize"],
    current: {
      title: "Собирает контекст по релизу 2.3",
      projectSlug: "contact-center",
      elapsed: "12 мин",
      lastStep: "Передал реализацию Coder",
    },
    lastActiveAt: "сейчас",
    tasksToday: 9,
    tokensToday: "42.1k",
    locked: true,
    history: [
      { id: "h-1", title: "Утренний дайджест", outcome: "done", finishedAt: "09:31" },
      { id: "h-2", title: "Разбор exp_033", project: "LTV Hackathon", outcome: "done", finishedAt: "Вчера" },
      { id: "h-3", title: "План на неделю", outcome: "done", finishedAt: "Пн" },
    ],
  },
  {
    id: "analyzer",
    name: "Analyzer",
    role: "Анализ задач и требований",
    purpose: "Разбирает задачу до начала работы: уточняет требования, находит противоречия и предлагает план.",
    status: "working",
    model: "Claude",
    projectSlugs: [],
    tools: ["Files", "Kanban", "Memory"],
    skills: ["analysis", "requirements", "planning"],
    current: {
      title: "Разбирает требования к OCR валидации",
      projectSlug: "ocr-registry",
      elapsed: "6 мин",
      lastStep: "Сверил требования с решениями в памяти",
    },
    lastActiveAt: "сейчас",
    tasksToday: 5,
    tokensToday: "23.8k",
    history: [
      { id: "a-1", title: "Разбор auth refresh", project: "Contact Center", outcome: "done", finishedAt: "11:04" },
      { id: "a-2", title: "Требования к Tasks UI", project: "Hermes", outcome: "done", finishedAt: "Вчера" },
      { id: "a-3", title: "Оценка invoice parser", project: "Invoice Parser", outcome: "stopped", finishedAt: "Вчера" },
    ],
  },
  {
    id: "researcher",
    name: "Researcher",
    role: "Исследование и поиск информации",
    purpose: "Ищет информацию во внешних источниках и в памяти, сравнивает варианты и приносит короткую сводку.",
    status: "idle",
    model: "Auto",
    projectSlugs: ["ltv-hackathon", "support-insights"],
    tools: ["Web", "Files", "Memory"],
    skills: ["research", "summarize"],
    lastActiveAt: "41 мин назад",
    tasksToday: 2,
    tokensToday: "11.2k",
    history: [
      { id: "r-1", title: "Сравнение OCR провайдеров", project: "OCR Registry", outcome: "done", finishedAt: "11:52" },
      { id: "r-2", title: "Бенчмарки LTV моделей", project: "LTV Hackathon", outcome: "done", finishedAt: "Вчера" },
    ],
  },
  {
    id: "coder",
    name: "Coder",
    role: "Реализация",
    purpose: "Пишет и правит код через Codex, открывает ветки и готовит изменения к проверке.",
    status: "working",
    model: "Codex",
    projectSlugs: ["contact-center", "hermes", "ocr-registry"],
    tools: ["Files", "Terminal", "Codex"],
    skills: ["implementation", "codex", "refactor"],
    current: {
      title: "auth refresh",
      projectSlug: "contact-center",
      elapsed: "12 мин",
      lastStep: "Добавил синхронизацию обновления токена",
    },
    lastActiveAt: "сейчас",
    tasksToday: 4,
    tokensToday: "36.5k",
    history: [
      { id: "c-1", title: "Исправить auth gateway", project: "Contact Center", outcome: "done", finishedAt: "12:42" },
      { id: "c-2", title: "Tasks UI", project: "Hermes", outcome: "done", finishedAt: "10:05" },
      { id: "c-3", title: "Migration scripts", project: "Contact Center", outcome: "failed", finishedAt: "Вчера" },
    ],
  },
  {
    id: "tester",
    name: "Tester",
    role: "Тестирование и проверка результата",
    purpose: "Проверяет реализацию, тесты и возможные регрессии.",
    status: "idle",
    model: "Auto",
    projectSlugs: [],
    tools: ["Terminal", "Files", "Codex"],
    skills: ["testing", "code-review", "pytest"],
    lastActiveAt: "18 мин назад",
    tasksToday: 4,
    tokensToday: "18.4k",
    history: [
      { id: "t-1", title: "Проверить auth refresh", project: "Contact Center", outcome: "done", finishedAt: "12:26" },
      { id: "t-2", title: "Проверить OCR pipeline", project: "OCR Registry", outcome: "done", finishedAt: "Вчера" },
      { id: "t-3", title: "LTV regression tests", project: "LTV Hackathon", outcome: "failed", finishedAt: "Вчера" },
    ],
  },
  {
    id: "reviewer",
    name: "Reviewer",
    role: "Финальная проверка",
    purpose: "Смотрит результат целиком перед тем, как показать его вам: качество, риски и что осталось незакрытым.",
    status: "disabled",
    model: "Claude",
    projectSlugs: ["contact-center"],
    tools: ["Files", "Kanban"],
    skills: ["code-review", "regression"],
    lastActiveAt: "2 дня назад",
    tasksToday: 0,
    tokensToday: "0",
    history: [
      { id: "rv-1", title: "Review релиза 2.2", project: "Contact Center", outcome: "done", finishedAt: "2 дня назад" },
    ],
  },
]

export const outcomeLabel: Record<AgentRun["outcome"], string> = {
  done: "Завершено",
  failed: "Ошибка",
  stopped: "Остановлено",
}

export function projectScopeLabel(slugs: string[]): string {
  if (!slugs.length) return "Все проекты"
  const names = slugs.map((slug) => projects.find((project) => project.slug === slug)?.name ?? slug)
  if (names.length <= 2) return names.join(", ")
  return `${names[0]}, ${names[1]} +${names.length - 2}`
}

export function projectNameBySlug(slug?: string): string | undefined {
  if (!slug) return undefined
  return projects.find((project) => project.slug === slug)?.name
}

export function countsLabel(list: Agent[]): string {
  const active = list.filter((agent) => agent.status !== "disabled").length
  const disabled = list.filter((agent) => agent.status === "disabled").length
  const parts = [`${active} ${plural(active, "активный", "активных", "активных")}`]
  if (disabled) parts.push(`${disabled} ${plural(disabled, "отключён", "отключено", "отключено")}`)
  return parts.join(" · ")
}

function plural(count: number, one: string, few: string, many: string): string {
  const mod10 = count % 10
  const mod100 = count % 100
  if (mod10 === 1 && mod100 !== 11) return one
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return few
  return many
}

/** A blank agent for the create flow. */
export function emptyAgent(): Agent {
  return {
    id: `agent-${Date.now()}`,
    name: "",
    role: "",
    purpose: "",
    status: "idle",
    model: "Auto",
    projectSlugs: [],
    tools: ["Files"],
    skills: [],
    tasksToday: 0,
    tokensToday: "0",
    lastActiveAt: "ещё не работал",
    history: [],
  }
}
