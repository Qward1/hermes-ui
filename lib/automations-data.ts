import { projects } from "@/lib/projects-data"
import { conversations } from "@/lib/conversations-data"

export type AutomationKind = "reminder" | "agent"
export type AutomationStatus = "active" | "paused" | "completed"
export type AutomationCadence = "once" | "recurring"
export type ExecutionStatus = "ok" | "partial" | "failed"

export type Destination = {
  channel: "telegram" | "web"
  target: string
}

export type AutomationExecution = {
  id: string
  /** Human-readable, e.g. "Сегодня, 10:00". */
  startedAt: string
  status: ExecutionStatus
  /** Short result preview shown when a run is expanded. */
  summary?: string[]
  note?: string
  delivered?: boolean
}

export type Automation = {
  id: string
  title: string
  kind: AutomationKind
  cadence: AutomationCadence
  status: AutomationStatus
  /** Always human language: "Каждый день · 10:00". */
  scheduleText: string
  /** Split parts used in the drawer's "Когда" section. */
  scheduleRepeat: string
  scheduleTime: string
  nextRunText?: string
  timezone?: string
  description: string
  /** For agent automations: what Hermes will actually do. */
  behavior?: string[]
  /** Compact human list of what it reads. */
  uses?: string[]
  destination: Destination
  projectSlug?: string
  conversationId?: string
  relatedTaskIds?: string[]
  executions: AutomationExecution[]
}

export const automationStatusLabel: Record<AutomationStatus, string> = {
  active: "Активна",
  paused: "На паузе",
  completed: "Выполнено",
}

export const automationKindLabel: Record<AutomationKind, string> = {
  reminder: "Напоминание",
  agent: "Hermes",
}

export const cadenceLabel: Record<AutomationCadence, string> = {
  once: "Один раз",
  recurring: "Регулярно",
}

export const executionStatusLabel: Record<ExecutionStatus, string> = {
  ok: "Выполнено",
  partial: "Выполнено частично",
  failed: "Не удалось",
}

export const destinationLabel = (destination: Destination) =>
  `${destination.channel === "telegram" ? "Telegram" : "Web"} · ${destination.target}`

export const automations: Automation[] = [
  {
    id: "morning-brief",
    title: "Утренний бриф",
    kind: "agent",
    cadence: "recurring",
    status: "active",
    scheduleText: "Каждый день · 10:00",
    scheduleRepeat: "Каждый день",
    scheduleTime: "10:00",
    nextRunText: "Завтра, 10:00",
    timezone: "Europe/Moscow",
    description: "Краткий статус задач и проектов",
    behavior: [
      "Проверит актуальные задачи, активные проекты и сегодняшние напоминания.",
      "Сформирует короткий утренний бриф и отправит его в Telegram.",
    ],
    uses: ["важные задачи", "активные проекты", "просроченное", "сегодняшние напоминания"],
    destination: { channel: "telegram", target: "Inbox" },
    executions: [
      {
        id: "mb-1",
        startedAt: "Сегодня, 10:00",
        status: "ok",
        delivered: true,
        summary: ["3 задачи требуют внимания.", "Codex завершил auth refresh.", "Сегодня 2 напоминания."],
      },
      {
        id: "mb-2",
        startedAt: "Вчера, 10:00",
        status: "ok",
        delivered: true,
        summary: ["5 задач в работе.", "OCR проверка снова просрочена.", "Сегодня 1 напоминание."],
      },
      {
        id: "mb-3",
        startedAt: "20 августа, 10:00",
        status: "partial",
        delivered: true,
        note: "Не удалось получить задачи. Бриф отправлен с неполными данными.",
      },
    ],
  },
  {
    id: "evening-summary",
    title: "Вечерний итог",
    kind: "agent",
    cadence: "recurring",
    status: "active",
    scheduleText: "Каждый день · 20:00",
    scheduleRepeat: "Каждый день",
    scheduleTime: "20:00",
    nextRunText: "Сегодня, 20:00",
    timezone: "Europe/Moscow",
    description: "Что сделано, что изменилось и что осталось",
    behavior: [
      "Соберёт завершённые задачи, важные изменения и принятые решения за день.",
      "Подготовит вечерний итог и отправит его в Telegram.",
    ],
    uses: ["завершённые задачи", "важные изменения", "решения", "что осталось на завтра"],
    destination: { channel: "telegram", target: "Inbox" },
    executions: [
      {
        id: "es-1",
        startedAt: "Вчера, 20:00",
        status: "ok",
        delivered: true,
        summary: ["Завершено 4 задачи.", "Принято решение по refresh flow.", "На завтра осталось 3 задачи."],
      },
      { id: "es-2", startedAt: "20 августа, 20:00", status: "ok", delivered: true },
    ],
  },
  {
    id: "check-deployment",
    title: "Проверить deployment",
    kind: "reminder",
    cadence: "once",
    status: "active",
    scheduleText: "Сегодня · 15:00",
    scheduleRepeat: "Один раз",
    scheduleTime: "15:00",
    nextRunText: "Сегодня, 15:00",
    timezone: "Europe/Moscow",
    description: "Напоминание перед релизом 2.3",
    destination: { channel: "telegram", target: "Auth refresh" },
    projectSlug: "contact-center",
    conversationId: "auth-release",
    relatedTaskIds: ["t-03"],
    executions: [],
  },
  {
    id: "back-to-ltv",
    title: "Вернуться к LTV эксперименту",
    kind: "reminder",
    cadence: "once",
    status: "active",
    scheduleText: "Сегодня · 18:30",
    scheduleRepeat: "Один раз",
    scheduleTime: "18:30",
    nextRunText: "Сегодня, 18:30",
    timezone: "Europe/Moscow",
    description: "Вернуться к разбору exp_033",
    destination: { channel: "telegram", target: "LTV Experiments" },
    projectSlug: "ltv-hackathon",
    conversationId: "ltv-exp-033",
    relatedTaskIds: ["t-06"],
    executions: [],
  },
  {
    id: "ocr-call",
    title: "Позвонить по OCR проекту",
    kind: "reminder",
    cadence: "once",
    status: "active",
    scheduleText: "Завтра · 12:00",
    scheduleRepeat: "Завтра",
    scheduleTime: "12:00",
    nextRunText: "Завтра, 12:00",
    timezone: "Europe/Moscow",
    description: "Обсудить качество распознавания",
    destination: { channel: "telegram", target: "Inbox" },
    projectSlug: "ocr-registry",
    executions: [],
  },
  {
    id: "week-review",
    title: "Ревью планов на неделю",
    kind: "reminder",
    cadence: "once",
    status: "active",
    scheduleText: "Завтра · 17:00",
    scheduleRepeat: "Завтра",
    scheduleTime: "17:00",
    nextRunText: "Завтра, 17:00",
    timezone: "Europe/Moscow",
    description: "Свести планы по всем проектам",
    destination: { channel: "telegram", target: "Inbox" },
    executions: [],
  },
  {
    id: "stuck-tasks",
    title: "Проверить зависшие задачи",
    kind: "agent",
    cadence: "recurring",
    status: "active",
    scheduleText: "Каждый понедельник · 10:30",
    scheduleRepeat: "Каждый понедельник",
    scheduleTime: "10:30",
    nextRunText: "В понедельник, 10:30",
    timezone: "Europe/Moscow",
    description: "Задачи без прогресса и короткая сводка по ним",
    behavior: [
      "Найдёт задачи без прогресса по всем активным проектам.",
      "Подготовит краткую сводку и отправит её в Telegram.",
    ],
    uses: ["текущие задачи", "статус проектов", "историю изменений"],
    destination: { channel: "telegram", target: "Inbox" },
    executions: [
      {
        id: "st-1",
        startedAt: "18 августа, 10:30",
        status: "ok",
        delivered: true,
        summary: ["6 задач без прогресса больше недели.", "Больше всего в OCR Registry."],
      },
    ],
  },
  {
    id: "ocr-weekly",
    title: "Еженедельный обзор OCR",
    kind: "agent",
    cadence: "recurring",
    status: "paused",
    scheduleText: "Каждую пятницу · 18:00",
    scheduleRepeat: "Каждую пятницу",
    scheduleTime: "18:00",
    timezone: "Europe/Moscow",
    description: "Качество распознавания и открытые проверки",
    behavior: [
      "Проверит проект OCR Registry, откроет открытые задачи и последние решения.",
      "Подготовит краткий обзор недели.",
    ],
    uses: ["задачи проекта", "последние решения", "статус проверок"],
    destination: { channel: "telegram", target: "Inbox" },
    projectSlug: "ocr-registry",
    conversationId: "ocr-quality",
    executions: [
      { id: "ow-1", startedAt: "15 августа, 18:00", status: "ok", delivered: true, summary: ["Качество выросло до 92%.", "42 документа ждут ручной проверки."] },
      { id: "ow-2", startedAt: "8 августа, 18:00", status: "failed", note: "Не удалось получить статус проверок." },
    ],
  },
  {
    id: "release-check",
    title: "Проверить статус релиза 2.3",
    kind: "reminder",
    cadence: "once",
    status: "completed",
    scheduleText: "Вчера · 16:00",
    scheduleRepeat: "Один раз",
    scheduleTime: "16:00",
    timezone: "Europe/Moscow",
    description: "Напоминание перед review",
    destination: { channel: "telegram", target: "Auth refresh" },
    projectSlug: "contact-center",
    executions: [{ id: "rc-1", startedAt: "Вчера, 16:00", status: "ok", delivered: true }],
  },
]

/**
 * Today page reads its reminder strip from here so both surfaces agree.
 * Only one-time reminders that are still pending show up.
 */
export const todayReminders = automations
  .filter((item) => item.kind === "reminder" && item.cadence === "once" && item.status === "active")
  .map((item) => ({
    id: item.id,
    label: item.scheduleRepeat === "Завтра" ? "Завтра" : item.scheduleTime,
    title: item.title,
    soon: item.scheduleText.startsWith("Сегодня") && item.scheduleTime === "15:00",
  }))

export const automationCounts = (list: Automation[]) => ({
  active: list.filter((item) => item.status === "active").length,
  paused: list.filter((item) => item.status === "paused").length,
  completed: list.filter((item) => item.status === "completed").length,
})

export function countsLabel(list: Automation[]): string {
  const { active, paused } = automationCounts(list)
  const activeWord = active === 1 ? "активная" : "активных"
  const parts = [`${active} ${activeWord}`]
  if (paused) parts.push(`${paused} на паузе`)
  return parts.join(" · ")
}

export const projectName = (slug?: string) => projects.find((project) => project.slug === slug)?.name
export const conversationTitle = (id?: string) => conversations.find((entry) => entry.id === id)?.title

/**
 * Deterministic mock interpretation for the natural-language composer.
 * Real parsing belongs to the Hermes agent; this only demonstrates the flow.
 */
export type Interpretation = {
  title: string
  kind: AutomationKind
  cadence: AutomationCadence
  scheduleRepeat: string
  scheduleTime: string
  scheduleText: string
  nextRunText: string
  action: string
  behavior?: string[]
  destination: Destination
  projectSlug?: string
}

export const composerExamples = [
  "Напомни завтра проверить deployment",
  "Каждый день в 10 присылай утренний бриф",
  "Через два часа верни меня к эксперименту",
  "Каждую пятницу подводи итог по OCR",
] as const

const presets: { match: string; value: Interpretation }[] = [
  {
    match: "напомни завтра проверить deployment",
    value: {
      title: "Проверить deployment",
      kind: "reminder",
      cadence: "once",
      scheduleRepeat: "Завтра",
      scheduleTime: "10:00",
      scheduleText: "Завтра · 10:00",
      nextRunText: "Завтра, 10:00",
      action: "Напомнить проверить deployment",
      destination: { channel: "telegram", target: "Inbox" },
      projectSlug: "contact-center",
    },
  },
  {
    match: "каждый день в 10 присылай утренний бриф",
    value: {
      title: "Утренний бриф",
      kind: "agent",
      cadence: "recurring",
      scheduleRepeat: "Каждый день",
      scheduleTime: "10:00",
      scheduleText: "Каждый день · 10:00",
      nextRunText: "Завтра, 10:00",
      action: "Собрать краткий утренний бриф по задачам и проектам",
      behavior: ["проверит важные задачи;", "посмотрит активные проекты;", "соберёт сегодняшние напоминания."],
      destination: { channel: "telegram", target: "Inbox" },
    },
  },
  {
    match: "через два часа верни меня к эксперименту",
    value: {
      title: "Вернуться к эксперименту",
      kind: "reminder",
      cadence: "once",
      scheduleRepeat: "Через 2 часа",
      scheduleTime: "16:00",
      scheduleText: "Через 2 часа",
      nextRunText: "Сегодня, 16:00",
      action: "Вернуть внимание к LTV эксперименту",
      destination: { channel: "telegram", target: "LTV Experiments" },
      projectSlug: "ltv-hackathon",
    },
  },
  {
    match: "каждую пятницу подводи итог по ocr",
    value: {
      title: "Еженедельный обзор OCR",
      kind: "agent",
      cadence: "recurring",
      scheduleRepeat: "Каждую пятницу",
      scheduleTime: "18:00",
      scheduleText: "Каждую пятницу · 18:00",
      nextRunText: "В пятницу, 18:00",
      action: "Подготовить недельный обзор проекта OCR Registry",
      behavior: ["проверит проект;", "соберёт открытые задачи;", "посмотрит последние решения."],
      destination: { channel: "telegram", target: "Inbox" },
      projectSlug: "ocr-registry",
    },
  },
  {
    match: "каждый понедельник утром показывай мне зависшие задачи",
    value: {
      title: "Зависшие задачи",
      kind: "agent",
      cadence: "recurring",
      scheduleRepeat: "Каждый понедельник",
      scheduleTime: "10:00",
      scheduleText: "Каждый понедельник · 10:00",
      nextRunText: "В понедельник, 10:00",
      action: "Найти зависшие задачи и подготовить сводку",
      behavior: ["найдёт задачи без прогресса;", "сгруппирует их по проектам."],
      destination: { channel: "telegram", target: "Inbox" },
    },
  },
  {
    match: "завтра в 14 напомни проверить migration",
    value: {
      title: "Проверить migration",
      kind: "reminder",
      cadence: "once",
      scheduleRepeat: "Завтра",
      scheduleTime: "14:00",
      scheduleText: "Завтра · 14:00",
      nextRunText: "Завтра, 14:00",
      action: "Напомнить проверить migration scripts",
      destination: { channel: "telegram", target: "Inbox" },
      projectSlug: "contact-center",
    },
  },
  {
    match: "каждую пятницу вечером сделай обзор ltv проекта",
    value: {
      title: "Еженедельный обзор LTV",
      kind: "agent",
      cadence: "recurring",
      scheduleRepeat: "Каждую пятницу",
      scheduleTime: "19:00",
      scheduleText: "Каждую пятницу · 19:00",
      nextRunText: "В пятницу, 19:00",
      action: "Подготовить недельный обзор проекта LTV Hackathon",
      behavior: ["проверит проект;", "соберёт открытые задачи;", "посмотрит последние решения;", "подготовит краткую сводку."],
      destination: { channel: "telegram", target: "LTV Experiments" },
      projectSlug: "ltv-hackathon",
    },
  },
]

const normalize = (text: string) => text.toLowerCase().replace(/[.,!?]/g, " ").replace(/\s+/g, " ").trim()

/** Picks the closest preset by shared words, so any input yields a sensible preview. */
export function interpret(input: string): Interpretation {
  const text = normalize(input)
  const exact = presets.find((preset) => text === preset.match || text.includes(preset.match))
  if (exact) return exact.value

  const words = text.split(" ").filter((word) => word.length > 3)
  let best = presets[0]
  let bestScore = 0
  for (const preset of presets) {
    const score = words.filter((word) => preset.match.includes(word)).length
    if (score > bestScore) {
      best = preset
      bestScore = score
    }
  }

  if (bestScore >= 2) return best.value

  const recurring = /кажд|по будням|еженедельн|каждую|каждый/.test(text)
  const trimmed = input.trim()
  return {
    title: trimmed.length > 48 ? `${trimmed.slice(0, 48)}…` : trimmed || "Новая автоматизация",
    kind: recurring ? "agent" : "reminder",
    cadence: recurring ? "recurring" : "once",
    scheduleRepeat: recurring ? "Каждый день" : "Завтра",
    scheduleTime: "10:00",
    scheduleText: recurring ? "Каждый день · 10:00" : "Завтра · 10:00",
    nextRunText: "Завтра, 10:00",
    action: recurring ? "Подготовить краткую сводку" : trimmed || "Напоминание",
    behavior: recurring ? ["проверит задачи и проекты;", "подготовит краткую сводку."] : undefined,
    destination: { channel: "telegram", target: "Inbox" },
  }
}

export function automationFromInterpretation(value: Interpretation): Automation {
  return {
    id: `local-${Date.now()}`,
    title: value.title,
    kind: value.kind,
    cadence: value.cadence,
    status: "active",
    scheduleText: value.scheduleText,
    scheduleRepeat: value.scheduleRepeat,
    scheduleTime: value.scheduleTime,
    nextRunText: value.nextRunText,
    timezone: "Europe/Moscow",
    description: value.action,
    behavior: value.kind === "agent" ? [`${value.action}.`, "Результат придёт в Telegram."] : undefined,
    // Interpreted steps read as a list, not as sentences.
    uses: value.behavior?.length
      ? value.behavior.map((line) => line.replace(/[;.]$/, ""))
      : value.kind === "agent"
        ? ["текущие задачи", "статус проектов", "напоминания"]
        : undefined,
    destination: value.destination,
    projectSlug: value.projectSlug,
    executions: [],
  }
}
