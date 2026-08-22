import { memories, memoryProjects, projectsLabel, recordsLabel } from "@/lib/memory-data"
import { automations, automationCounts } from "@/lib/automations-data"
import { codexJobs } from "@/lib/codex-data"

/* ---------------------------------------------------------------------------
 * Shared mock system state.
 *
 * Values that also appear elsewhere in the app (memory count, automation
 * count, Codex queue) are derived from the existing datasets so System and
 * Settings can never contradict the rest of Hermes.
 * ------------------------------------------------------------------------- */

export const hermesVersion = "0.20.4"

export const server = {
  cpuCores: 2,
  memoryTotalGb: 4,
  diskTotalGb: 40,
  /** Used in Codex settings to justify the concurrency recommendation. */
  label: "2 vCPU · 4 GB RAM · 40 GB",
}

const memoryRecords = memories.length
const memoryProjectCount = memoryProjects(memories).length
const activeAutomations = automationCounts(automations).active
const codexRunning = codexJobs.filter((job) => job.status === "running").length
const codexQueued = codexJobs.filter((job) => job.status === "queued").length

export const systemFacts = {
  memoryRecords,
  memoryProjectCount,
  memorySummary: `${recordsLabel(memoryRecords)} · ${projectsLabel(memoryProjectCount)}`,
  activeAutomations,
  codexRunning,
  codexQueued,
}

/* -------------------------------------------------------------------------- */

export type ComponentState = "ok" | "connected" | "authorized" | "warning" | "error" | "off"

export const componentStateLabel: Record<ComponentState, string> = {
  ok: "Работает",
  connected: "Подключён",
  authorized: "Авторизован",
  warning: "Предупреждение",
  error: "Ошибка",
  off: "Отключён",
}

export type SystemComponent = {
  id: string
  name: string
  state: ComponentState
  /** One short line shown on the row. */
  detail: string
  /** Optional drawer content. Rows without it are informational only. */
  facts?: { label: string; value: string }[]
  note?: string
  link?: { label: string; href: string }
}

export const systemComponents: SystemComponent[] = [
  {
    id: "hermes-agent",
    name: "Hermes Agent",
    state: "ok",
    detail: `v${hermesVersion}`,
    facts: [
      { label: "Версия", value: hermesVersion },
      { label: "Работает без перезапуска", value: "4 дня" },
      { label: "Последний ответ", value: "1 мин назад" },
    ],
  },
  {
    id: "telegram",
    name: "Telegram",
    state: "connected",
    detail: "Последнее сообщение: 3 мин назад",
    facts: [
      { label: "Доступ", value: "Только мой аккаунт" },
      { label: "Активные topics", value: "4" },
      { label: "Последнее сообщение", value: "3 мин назад" },
    ],
    note: "Каждый topic ведёт отдельный контекст разговора.",
  },
  {
    id: "context-hub",
    name: "Context Hub",
    state: "ok",
    detail: systemFacts.memorySummary,
    facts: [
      { label: "Память", value: recordsLabel(memoryRecords) },
      { label: "Проекты", value: String(memoryProjectCount) },
      { label: "Последний sync", value: "5 мин назад" },
      { label: "Среднее время поиска", value: "~15 мс" },
    ],
    link: { label: "Открыть память", href: "/memory" },
  },
  {
    id: "postgres",
    name: "PostgreSQL",
    state: "ok",
    detail: "Context Store",
    facts: [
      { label: "Роль", value: "Context Store" },
      { label: "Объём", value: "~9 MB" },
      { label: "Последняя проверка", value: "Сегодня, 03:37" },
    ],
  },
  {
    id: "codex",
    name: "Codex",
    state: "authorized",
    detail: "CLI доступен",
    facts: [
      { label: "Текущие задачи", value: String(codexRunning) },
      { label: "В очереди", value: String(codexQueued) },
      { label: "Последний запуск", value: "12 мин назад" },
    ],
    link: { label: "Открыть Codex", href: "/codex" },
  },
  {
    id: "automations",
    name: "Автоматизации",
    state: "ok",
    detail: `${activeAutomations} активных`,
    facts: [
      { label: "Активные", value: String(activeAutomations) },
      { label: "Последний запуск", value: "Сегодня, 10:00" },
      { label: "Ближайший запуск", value: "Сегодня, 15:00" },
    ],
    link: { label: "Открыть автоматизации", href: "/automations" },
  },
]

/* -------------------------------------------------------------------------- */

export type Resource = {
  id: string
  label: string
  value: string
  /** 0–100. Bars are shown because these numbers are genuinely measurable. */
  percent: number
  state: "normal" | "warning"
  hint?: string
}

export const resources: Resource[] = [
  { id: "cpu", label: "CPU", value: `18% · ${server.cpuCores} vCPU`, percent: 18, state: "normal" },
  { id: "memory", label: "Память", value: "1.0 / 4 GB", percent: 25, state: "normal" },
  { id: "disk", label: "Диск", value: "7.5 / 40 GB", percent: 19, state: "normal", hint: "Свободно ~32 GB" },
]

export const resourceStateLabel = { normal: "Норма", warning: "Требует внимания" } as const

/* -------------------------------------------------------------------------- */

export type PatchState = "ok" | "reapply" | "verify"

export const patchStateLabel: Record<PatchState, string> = {
  ok: "OK",
  reapply: "Требуется повторное применение",
  verify: "Требуется проверка совместимости",
}

export const hermesPatch = {
  version: hermesVersion,
  state: "ok" as PatchState,
  checked: "Сегодня",
  /** Only shown when the user expands the detail. No file paths, no diff. */
  explanation: [
    "Patch контролирует восстановление фоновых Codex-задач после перезапуска Hermes.",
    "Статус: совместим с текущей версией.",
  ],
}

/* -------------------------------------------------------------------------- */

export const storage = {
  codexLogs: {
    retention: "Хранить 30 дней",
    limit: "2 GB",
    current: "184 MB",
    percent: 9,
    lastCleanup: "Сегодня, 03:37",
  },
  memoryDatabase: "~9 MB",
}

/* -------------------------------------------------------------------------- */

export type SourceState = "synced" | "active" | "connected" | "manual"

export const sourceStateLabel: Record<SourceState, string> = {
  synced: "Синхронизировано",
  active: "Активен",
  connected: "Подключён",
  manual: "Не импортируются автоматически",
}

export type DataSource = {
  id: string
  name: string
  state: SourceState
  detail?: string
  updated?: string
  /** Shown in the source sheet opened from Settings. */
  facts?: { label: string; value: string }[]
  note?: string
}

export const dataSources: DataSource[] = [
  {
    id: "workspace",
    name: "Workspace",
    state: "synced",
    detail: "49 файлов",
    updated: "5 мин назад",
    facts: [
      { label: "Статус", value: "Подключён" },
      { label: "Синхронизация", value: "Автоматически" },
      { label: "Последнее обновление", value: "5 мин назад" },
      { label: "Разрешённые папки", value: "Projects, Hermes Inbox" },
    ],
  },
  {
    id: "manual-memory",
    name: "Manual memory",
    state: "active",
    facts: [
      { label: "Статус", value: "Активна" },
      { label: "Способ", value: "Записи, добавленные вручную" },
    ],
  },
  {
    id: "tasks",
    name: "Task source",
    state: "connected",
    updated: "Последнее обновление: 2 мин назад",
    facts: [
      { label: "Статус", value: "Подключён" },
      { label: "Синхронизация", value: "Автоматически" },
      { label: "Последнее обновление", value: "2 мин назад" },
    ],
  },
  {
    id: "sessions",
    name: "История разговоров",
    state: "manual",
    detail: "Хранится в Hermes",
    note: "Не копируется целиком в долговременную память.",
    facts: [
      { label: "Где хранится", value: "В Hermes" },
      { label: "Долговременная память", value: "Только важные записи" },
    ],
  },
]

/* -------------------------------------------------------------------------- */

export type IssueLevel = "warning" | "recovered"

export const issueLevelLabel: Record<IssueLevel, string> = {
  warning: "Предупреждение",
  recovered: "Восстановлено",
}

export const recentIssues = [
  {
    id: "brief-partial",
    at: "Сегодня, 10:00",
    level: "warning" as IssueLevel,
    text: "Morning Brief получил неполные данные о задачах. Бриф всё равно был отправлен.",
  },
  {
    id: "ocr-sync",
    at: "Вчера, 18:21",
    level: "recovered" as IssueLevel,
    text: "OCR source sync завершился после повторной попытки.",
  },
]

/* -------------------------------------------------------------------------- */

export const maintenance = [
  { id: "context", label: "Context maintenance", detail: "Каждые 5 мин · работает" },
  { id: "logs", label: "Codex log cleanup", detail: "Каждый день · работает" },
  { id: "patch", label: "Последняя проверка patch", detail: "Сегодня · OK" },
]

/* -------------------------------------------------------------------------- */

/** Header summary. Warnings come from components, not from resources. */
export function systemSummary() {
  const attention = systemComponents.filter((item) => item.state === "warning" || item.state === "error")
  if (!attention.length) return { healthy: true, text: "Все основные компоненты работают" }
  const word = attention.length === 1 ? "компонент требует" : "компонента требуют"
  return { healthy: false, text: `${attention.length} ${word} внимания` }
}

/* -------------------------------------------------------------------------- */

/** Defaults for the Settings page. Mock-only, no persistence. */
export const defaultSettings = {
  language: "ru",
  timezone: "Europe/Moscow",
  startPage: "today",
  theme: "dark",
  responseStyle: "balanced",
  proactivity: "balanced",
  autoMemory: "conservative",
  routineMessages: false,
  telegramPrimary: true,
  notifyReminders: true,
  notifyCodex: true,
  notifyErrors: "important",
  notifyRoutine: "silent",
  codexConcurrency: "1",
  codexRetention: "30",
  codexLimit: "2",
}

export type UserSettings = typeof defaultSettings
