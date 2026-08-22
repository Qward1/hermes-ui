/**
 * User-facing answer to "where does Hermes get long-term context?".
 * Deliberately behavioural: no storage engines, indexes or protocols leak here.
 */
import { initialVaultFiles, vaultFolders, type VaultFolder } from "@/lib/vault-data"

export type SourceStatus = "connected" | "synced" | "updating" | "paused" | "error"

export type SourceKind = "vault" | "sync" | "workspace" | "tasks" | "manual" | "conversations"

export type SourceActivity = {
  id: string
  at: string
  text: string
}

export type MemorySourceEntry = {
  id: string
  name: string
  kind: SourceKind
  status: SourceStatus
  /** One-line description of what the source provides. */
  summary: string
  /** Second line in the row: counts, freshness, or a short caveat. */
  meta?: string
  /** Label/value pairs shown in the detail view. */
  facts: { label: string; value: string }[]
  /** Plain-language explanation of when Hermes reaches for this source. */
  usage: string
  /** Essential sources can't be switched off from this screen. */
  essential?: boolean
  /** Sources with mock sync controls. */
  syncable?: boolean
  /** Only filesystem-style sources expose allowed folders. */
  folders?: VaultFolder[]
  /** Bidirectional sync detail, shown only for the PC ↔ server source. */
  endpoints?: { label: string; value: string }[]
  activity: SourceActivity[]
}

export const sourceStatusLabel: Record<SourceStatus, string> = {
  connected: "Подключён",
  synced: "Синхронизировано",
  updating: "Обновляется",
  paused: "На паузе",
  error: "Ошибка",
}

/** Vault counts come from the Vault view itself so the two never disagree. */
export const vaultFileCount = initialVaultFiles.length

export const workspaceFileCount = 49

export const memorySourceEntries: MemorySourceEntry[] = [
  {
    id: "hermes-vault",
    name: "Hermes Vault",
    kind: "vault",
    status: "synced",
    summary: "Markdown-файлы",
    meta: `${vaultFileCount} файлов · обновлён 2 мин назад`,
    facts: [
      { label: "Тип", value: "Markdown" },
      { label: "Файлов", value: String(vaultFileCount) },
      { label: "Последнее обновление", value: "2 мин назад" },
      { label: "Используется для", value: "Долгосрочной памяти и поиска" },
    ],
    usage: "Hermes обращается к этому источнику, когда текущего контекста недостаточно.",
    syncable: true,
    folders: [...vaultFolders],
    activity: [
      { id: "v-1", at: "12:42", text: "Обновлено 2 файла" },
      { id: "v-2", at: "12:18", text: "Добавлен knowledge/docker-harbor.md" },
      { id: "v-3", at: "11:54", text: "Синхронизация завершена" },
    ],
  },
  {
    id: "pc-server-sync",
    name: "ПК ↔ Сервер",
    kind: "sync",
    status: "synced",
    summary: "Локальная папка и серверный Vault",
    meta: "Последняя синхронизация: 3 мин назад",
    facts: [
      { label: "Режим", value: "Двусторонняя синхронизация" },
      { label: "Последняя синхронизация", value: "3 мин назад" },
      { label: "Используется для", value: "Доступа к Vault с ПК и с сервера" },
    ],
    endpoints: [
      { label: "Локальная папка", value: "Hermes Vault" },
      { label: "Сервер", value: "Hermes Vault" },
    ],
    usage: "Файлы остаются одинаковыми на ПК и на сервере, поэтому Hermes видит актуальную версию заметок.",
    syncable: true,
    activity: [
      { id: "s-1", at: "2 мин назад", text: "notes/docker.md обновлён на сервере" },
      { id: "s-2", at: "18 мин назад", text: "projects/hermes.md появился на ПК" },
      { id: "s-3", at: "40 мин назад", text: "Синхронизация завершена" },
    ],
  },
  {
    id: "workspace",
    name: "Workspace",
    kind: "workspace",
    status: "connected",
    summary: "Проектные Markdown-файлы",
    meta: `${workspaceFileCount} файлов`,
    facts: [
      { label: "Тип", value: "Markdown" },
      { label: "Файлов", value: String(workspaceFileCount) },
      { label: "Последнее обновление", value: "5 мин назад" },
      { label: "Используется для", value: "Контекста по проектам" },
    ],
    usage: "Hermes читает проектные файлы, когда вопрос касается конкретного проекта.",
    syncable: true,
    folders: ["Projects", "Notes", "Knowledge", "Inbox"],
    activity: [
      { id: "w-1", at: "12:30", text: "Обновлён projects/contact-center.md" },
      { id: "w-2", at: "11:05", text: "Синхронизация завершена" },
    ],
  },
  {
    id: "tasks",
    name: "Задачи",
    kind: "tasks",
    status: "connected",
    summary: "Статусы, сроки и история изменений",
    facts: [
      { label: "Тип", value: "Задачи и проекты" },
      { label: "Обновление", value: "Автоматически" },
      { label: "Используется для", value: "Понимания текущей работы" },
    ],
    usage: "Hermes сверяется с задачами, когда нужно понять, что уже сделано и что в работе.",
    activity: [
      { id: "t-1", at: "12:51", text: "Regression tests прошли 18/18" },
      { id: "t-2", at: "12:42", text: "Задача auth gateway ждёт проверки" },
    ],
  },
  {
    id: "manual-memory",
    name: "Ручная память",
    kind: "manual",
    status: "connected",
    summary: "Заметки, решения и факты",
    meta: "Сохранённые пользователем или Hermes",
    facts: [
      { label: "Тип", value: "Записи памяти" },
      { label: "Пополняется", value: "Вручную и по подтверждению" },
      { label: "Используется для", value: "Долгосрочной памяти" },
    ],
    usage: "Эти записи Hermes считает подтверждёнными и опирается на них в первую очередь.",
    activity: [
      { id: "m-1", at: "11:40", text: "Добавлена заметка о свежем срезе метрик" },
      { id: "m-2", at: "Вчера", text: "Добавлено решение про окно деплоя" },
    ],
  },
  {
    id: "conversations",
    name: "История разговоров",
    kind: "conversations",
    status: "connected",
    summary: "Хранится в Hermes",
    meta: "Не копируется целиком в долгосрочную память",
    facts: [
      { label: "Где хранится", value: "В Hermes" },
      { label: "В долгосрочную память", value: "Только важные выводы" },
      { label: "Используется для", value: "Продолжения разговоров" },
    ],
    usage:
      "В долгосрочную память попадают только важные выводы: решения, факты и договорённости. Сами переписки туда не переносятся.",
    essential: true,
    activity: [
      { id: "c-1", at: "12:10", text: "Из разговора сохранено 1 решение" },
      { id: "c-2", at: "Вчера", text: "Из разговора сохранён 1 факт" },
    ],
  },
]

export const sourceFilters = [
  { id: "all", label: "Все" },
  { id: "active", label: "Активные" },
  { id: "attention", label: "Требуют внимания" },
] as const

export type SourceFilter = (typeof sourceFilters)[number]["id"]

export const ingestedKinds = ["Markdown", "Текстовые документы", "Заметки", "Проектные файлы"]

export function isActiveStatus(status: SourceStatus) {
  return status === "connected" || status === "synced" || status === "updating"
}

export function needsAttention(status: SourceStatus) {
  return status === "paused" || status === "error"
}

export function sourcesSummary(entries: MemorySourceEntry[]) {
  const active = entries.filter((entry) => isActiveStatus(entry.status)).length
  return `${sourcesLabel(entries.length)} · ${active} ${active === 1 ? "активен" : "активны"}`
}

export function sourcesLabel(count: number) {
  const mod100 = count % 100
  const mod10 = count % 10
  if (mod100 >= 11 && mod100 <= 14) return `${count} источников`
  if (mod10 === 1) return `${count} источник`
  if (mod10 >= 2 && mod10 <= 4) return `${count} источника`
  return `${count} источников`
}
