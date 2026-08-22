/**
 * User-facing memory model. Deliberately simpler than the real Context Hub
 * schema: no raw ids, hashes, ranks or embeddings leak into the UI.
 */
export type MemoryType = "decision" | "note" | "fact" | "event" | "project_update"

export type MemorySource = "conversation" | "workspace" | "task" | "telegram" | "manual"

/** Coarse time bucket. Enough for grouping without a date engine. */
export type MemoryBucket = "today" | "yesterday" | "week" | "earlier"

export type MemoryItem = {
  id: string
  type: MemoryType
  title: string
  content: string
  projectSlug?: string
  projectName?: string
  source: MemorySource
  /** What the source actually was: a chat title, a file path, a task name. */
  sourceLabel?: string
  bucket: MemoryBucket
  /** Human-readable moment, shown as-is. */
  occurredAt: string
  /** Only where the mock data genuinely supports it. */
  status?: "confirmed" | "draft"
  /** User-facing retention reason, not hidden reasoning. */
  retentionReason?: string
  relatedTaskIds?: string[]
  conversationId?: string
  codexJobId?: string
}

export const memoryTypeLabel: Record<MemoryType, string> = {
  decision: "Решение",
  note: "Заметка",
  fact: "Факт",
  event: "Событие",
  project_update: "Обновление проекта",
}

export const memoryTypeFilters: { id: MemoryType | "all"; label: string }[] = [
  { id: "all", label: "Все" },
  { id: "decision", label: "Решения" },
  { id: "note", label: "Заметки" },
  { id: "fact", label: "Факты" },
  { id: "event", label: "События" },
  { id: "project_update", label: "Обновления проектов" },
]

export const memorySourceLabel: Record<MemorySource, string> = {
  conversation: "Разговор",
  workspace: "Workspace",
  task: "Задача",
  telegram: "Telegram",
  manual: "Добавлено вручную",
}

export const memoryBucketLabel: Record<MemoryBucket, string> = {
  today: "Сегодня",
  yesterday: "Вчера",
  week: "На этой неделе",
  earlier: "Ранее",
}

export const memoryBuckets: MemoryBucket[] = ["today", "yesterday", "week", "earlier"]

/** Approximate age in days, used only by the date filter. */
export const bucketAge: Record<MemoryBucket, number> = {
  today: 0,
  yesterday: 1,
  week: 4,
  earlier: 40,
}

export const memoryDateFilters: { id: string; label: string; maxAge: number }[] = [
  { id: "all", label: "Все время", maxAge: Number.POSITIVE_INFINITY },
  { id: "today", label: "Сегодня", maxAge: 0 },
  { id: "7d", label: "7 дней", maxAge: 7 },
  { id: "30d", label: "30 дней", maxAge: 30 },
]

export const memories: MemoryItem[] = [
  // Contact Center
  {
    id: "decision-lock-refresh",
    type: "decision",
    title: "Использовать lock для refresh flow",
    content:
      "Для refresh flow использовать lock, чтобы исключить параллельное обновление token state. Выбрано для устранения race condition под нагрузкой.",
    projectSlug: "contact-center",
    projectName: "Contact Center",
    source: "conversation",
    sourceLabel: "Auth gateway и релиз 2.3",
    bucket: "today",
    occurredAt: "Сегодня, 11:18",
    status: "confirmed",
    retentionReason: "Подтверждённое решение по активному проекту.",
    relatedTaskIds: ["t-01"],
    conversationId: "auth-release",
    codexJobId: "job-001",
  },
  {
    id: "update-codex-auth-fix",
    type: "project_update",
    title: "Codex завершил исправление auth refresh",
    content:
      "Codex изменил refresh flow, добавил блокировку параллельного обновления и 4 regression tests. Изменения ждут проверки.",
    projectSlug: "contact-center",
    projectName: "Contact Center",
    source: "task",
    sourceLabel: "Исправить auth gateway",
    bucket: "today",
    occurredAt: "Сегодня, 12:42",
    retentionReason: "Завершённая значимая работа.",
    relatedTaskIds: ["t-01", "t-02"],
    codexJobId: "job-001",
  },
  {
    id: "event-regression-18",
    type: "event",
    title: "Regression tests прошли 18/18",
    content: "Полный прогон regression tests auth-модуля завершён без ошибок.",
    projectSlug: "contact-center",
    projectName: "Contact Center",
    source: "task",
    sourceLabel: "Исправить auth gateway",
    bucket: "today",
    occurredAt: "Сегодня, 12:51",
    relatedTaskIds: ["t-01"],
    codexJobId: "job-001",
  },
  {
    id: "decision-auth-provider",
    type: "decision",
    title: "Не менять auth provider до релиза",
    content:
      "Замена auth provider отложена до релиза 2.3: слишком высокий риск для окна деплоя. Пересмотреть после релиза.",
    projectSlug: "contact-center",
    projectName: "Contact Center",
    source: "telegram",
    sourceLabel: "Обсуждение релиза 2.3",
    bucket: "yesterday",
    occurredAt: "Вчера, 18:04",
    status: "confirmed",
    retentionReason: "Важное решение по релизу.",
    conversationId: "auth-release",
  },
  {
    id: "note-deploy-window",
    type: "note",
    title: "Согласовать окно деплоя с поддержкой",
    content: "Поддержка просит не деплоить в пятницу вечером. Уточнить окно до среды.",
    projectSlug: "contact-center",
    projectName: "Contact Center",
    source: "manual",
    bucket: "yesterday",
    occurredAt: "Вчера, 15:20",
    retentionReason: "Явно сохранено пользователем.",
    relatedTaskIds: ["t-03"],
  },
  {
    id: "decision-logs-30-days",
    type: "decision",
    title: "Логи ошибок хранить 30 дней",
    content: "Хранение логов ошибок и Codex-запусков ограничено 30 днями, дальше — только агрегаты.",
    projectSlug: "contact-center",
    projectName: "Contact Center",
    source: "workspace",
    sourceLabel: "projects/contact-center/DECISIONS.md",
    bucket: "week",
    occurredAt: "На этой неделе",
    status: "confirmed",
  },
  {
    id: "fact-migrations-idempotency",
    type: "fact",
    title: "Миграции 2.3 не идемпотентны при повторном запуске",
    content: "Повторный запуск миграций релиза 2.3 падает на индексе conversations_idx. Нужна проверка перед деплоем.",
    projectSlug: "contact-center",
    projectName: "Contact Center",
    source: "task",
    sourceLabel: "Проверить migration scripts",
    bucket: "week",
    occurredAt: "На этой неделе",
    relatedTaskIds: ["t-04"],
  },
  {
    id: "update-release-notes",
    type: "project_update",
    title: "Release notes 2.3 переведены в черновик",
    content: "Собран черновик release notes: auth refresh, миграции, изменения API поддержки.",
    projectSlug: "contact-center",
    projectName: "Contact Center",
    source: "workspace",
    sourceLabel: "projects/contact-center/RELEASE.md",
    bucket: "week",
    occurredAt: "На этой неделе",
    status: "draft",
    relatedTaskIds: ["t-03"],
  },

  // LTV Hackathon
  {
    id: "event-exp-033",
    type: "event",
    title: "exp_033 завершён",
    content: "Эксперимент exp_033 завершён, прирост 4.2% на валидации.",
    projectSlug: "ltv-hackathon",
    projectName: "LTV Hackathon",
    source: "task",
    sourceLabel: "Проверить результат exp_033",
    bucket: "today",
    occurredAt: "Сегодня, 11:24",
    relatedTaskIds: ["t-06"],
    codexJobId: "job-003",
  },
  {
    id: "note-fresh-slice-metrics",
    type: "note",
    title: "Проверить метрики на свежем срезе перед ансамблем",
    content: "Перед включением exp_033 в ансамбль сверить метрики на свежем срезе данных.",
    projectSlug: "ltv-hackathon",
    projectName: "LTV Hackathon",
    source: "manual",
    bucket: "today",
    occurredAt: "Сегодня, 11:40",
    retentionReason: "Явно сохранено пользователем.",
    relatedTaskIds: ["t-07"],
  },
  {
    id: "update-cohorts-calc",
    type: "project_update",
    title: "Расчёт недельных когорт обновлён",
    content: "Codex уточнил расчёт недельных когорт и добавил проверку неполных периодов.",
    projectSlug: "ltv-hackathon",
    projectName: "LTV Hackathon",
    source: "task",
    sourceLabel: "Проанализировать ансамбль",
    bucket: "today",
    occurredAt: "Сегодня, 11:42",
    retentionReason: "Завершённая значимая работа.",
    relatedTaskIds: ["t-07"],
    codexJobId: "job-003",
  },
  {
    id: "decision-ensemble-weight",
    type: "decision",
    title: "Включать exp_033 с пониженным весом",
    content: "Модель exp_033 добавляется в ансамбль с пониженным весом до проверки декабрьской когорты.",
    projectSlug: "ltv-hackathon",
    projectName: "LTV Hackathon",
    source: "conversation",
    sourceLabel: "Разбор exp_033",
    bucket: "yesterday",
    occurredAt: "Вчера, 11:36",
    status: "confirmed",
    conversationId: "ltv-exp-033",
    relatedTaskIds: ["t-07"],
  },
  {
    id: "decision-seq-diversity",
    type: "decision",
    title: "SEQ даёт полезное diversity для ансамбля",
    content: "Оставляем SEQ в ансамбле: модель добавляет diversity даже при более слабой одиночной метрике.",
    projectSlug: "ltv-hackathon",
    projectName: "LTV Hackathon",
    source: "conversation",
    sourceLabel: "Разбор exp_033",
    bucket: "week",
    occurredAt: "На этой неделе",
    status: "confirmed",
    conversationId: "ltv-exp-033",
  },
  {
    id: "fact-december-cohort",
    type: "fact",
    title: "Декабрьская когорта даёт нестабильный прирост",
    content: "В декабрьской когорте прирост не подтверждается: разброс метрик выше, чем в остальных трёх.",
    projectSlug: "ltv-hackathon",
    projectName: "LTV Hackathon",
    source: "conversation",
    sourceLabel: "Разбор exp_033",
    bucket: "week",
    occurredAt: "На этой неделе",
    conversationId: "ltv-exp-033",
  },

  // OCR Registry
  {
    id: "fact-42-documents",
    type: "fact",
    title: "42 документа требуют ручной проверки",
    content: "После пакетной обработки 42 документа оказались ниже порога уверенности и требуют ручной валидации.",
    projectSlug: "ocr-registry",
    projectName: "OCR Registry",
    source: "conversation",
    sourceLabel: "Качество OCR на архиве",
    bucket: "today",
    occurredAt: "Сегодня, 10:05",
    relatedTaskIds: ["t-09", "t-10"],
    conversationId: "ocr-quality",
  },
  {
    id: "update-ocr-quality-gate",
    type: "project_update",
    title: "OCR quality gate ниже порога",
    content: "Quality gate распознавания опустился ниже целевого порога на архивных сканах.",
    projectSlug: "ocr-registry",
    projectName: "OCR Registry",
    source: "task",
    sourceLabel: "Проверить OCR quality",
    bucket: "yesterday",
    occurredAt: "Вчера, 14:12",
    relatedTaskIds: ["t-09"],
  },
  {
    id: "event-ocr-tests-failed",
    type: "event",
    title: "Integration tests OCR preprocessing не прошли",
    content: "Две проверки упали после изменения нормализации orientation. Требуют пересмотра fixture.",
    projectSlug: "ocr-registry",
    projectName: "OCR Registry",
    source: "task",
    sourceLabel: "Разобрать ошибки распознавания",
    bucket: "yesterday",
    occurredAt: "Вчера, 16:23",
    relatedTaskIds: ["t-11"],
    codexJobId: "job-004",
  },
  {
    id: "decision-manual-validation-batches",
    type: "decision",
    title: "Ручную валидацию делать пакетами по 20 документов",
    content: "Ручная проверка распознавания разбивается на пакеты по 20 документов, чтобы не терять контекст.",
    projectSlug: "ocr-registry",
    projectName: "OCR Registry",
    source: "manual",
    bucket: "week",
    occurredAt: "На этой неделе",
    status: "confirmed",
    relatedTaskIds: ["t-10"],
  },
  {
    id: "note-exif-rotation",
    type: "note",
    title: "Проверить EXIF rotation на сканах 2019",
    content: "Часть архивных сканов 2019 года приходит с некорректным EXIF rotation.",
    projectSlug: "ocr-registry",
    projectName: "OCR Registry",
    source: "workspace",
    sourceLabel: "projects/ocr-registry/NOTES.md",
    bucket: "week",
    occurredAt: "На этой неделе",
  },

  // Hermes
  {
    id: "decision-context-hub-usage",
    type: "decision",
    title: "Context Hub использовать только при необходимости",
    content: "Обращение к Context Hub — по необходимости, а не на каждом запросе: экономим контекст и время ответа.",
    projectSlug: "hermes",
    projectName: "Hermes",
    source: "workspace",
    sourceLabel: "projects/hermes/DECISIONS.md",
    bucket: "week",
    occurredAt: "На этой неделе",
    status: "confirmed",
  },
  {
    id: "decision-no-vector-db",
    type: "decision",
    title: "Не добавлять vector DB без реального retrieval miss",
    content: "Векторное хранилище добавляем только после подтверждённых промахов поиска на реальных данных.",
    projectSlug: "hermes",
    projectName: "Hermes",
    source: "workspace",
    sourceLabel: "projects/hermes/DECISIONS.md",
    bucket: "week",
    occurredAt: "На этой неделе",
    status: "confirmed",
  },
  {
    id: "update-stage-5-codex",
    type: "project_update",
    title: "Stage 5: Codex Control Center завершён",
    content: "Собраны обзор Codex, детальная страница задачи, диффы, активность и логи.",
    projectSlug: "hermes",
    projectName: "Hermes",
    source: "task",
    sourceLabel: "Реализовать Tasks UI",
    bucket: "today",
    occurredAt: "Сегодня, 09:12",
    retentionReason: "Завершённая значимая работа.",
    relatedTaskIds: ["t-12"],
  },
  {
    id: "note-mobile-navigation",
    type: "note",
    title: "Проверить mobile navigation на узких экранах",
    content: "На 360px нижняя навигация перекрывает нижние действия в drawer. Проверить отступы.",
    projectSlug: "hermes",
    projectName: "Hermes",
    source: "manual",
    bucket: "yesterday",
    occurredAt: "Вчера, 19:40",
    retentionReason: "Явно сохранено пользователем.",
    relatedTaskIds: ["t-14"],
  },
  {
    id: "decision-drawer-pattern",
    type: "decision",
    title: "Детали сущностей открывать в правом drawer",
    content: "Задачи, записи памяти и связанные сущности открываются в правом drawer, на мобильном — полноэкранный sheet.",
    projectSlug: "hermes",
    projectName: "Hermes",
    source: "conversation",
    sourceLabel: "Stage 4: чаты",
    bucket: "earlier",
    occurredAt: "На прошлой неделе",
    status: "confirmed",
    conversationId: "hermes-stage-4",
    relatedTaskIds: ["t-13"],
  },

  // Support Insights
  {
    id: "fact-untagged-tickets",
    type: "fact",
    title: "18% обращений выгружаются без тегов",
    content: "В недельной выгрузке 18% обращений приходят без тегов — отчёт по темам смещён.",
    projectSlug: "support-insights",
    projectName: "Support Insights",
    source: "task",
    sourceLabel: "Проверить теги в выгрузке",
    bucket: "week",
    occurredAt: "На этой неделе",
    relatedTaskIds: ["t-16"],
  },
  {
    id: "decision-weekly-report",
    type: "decision",
    title: "Отчёт по обращениям собирать раз в неделю",
    content: "Сводный отчёт по обращениям формируется раз в неделю, по понедельникам.",
    projectSlug: "support-insights",
    projectName: "Support Insights",
    source: "telegram",
    sourceLabel: "Обсуждение отчётности",
    bucket: "earlier",
    occurredAt: "Две недели назад",
    status: "confirmed",
    relatedTaskIds: ["t-15"],
  },

  // Invoice Parser
  {
    id: "fact-supplier-pdf",
    type: "fact",
    title: "Новый поставщик присылает PDF без текстового слоя",
    content: "Счета нового поставщика приходят сканами без текстового слоя — нужен OCR-путь.",
    projectSlug: "invoice-parser",
    projectName: "Invoice Parser",
    source: "telegram",
    sourceLabel: "Счета от поставщика",
    bucket: "earlier",
    occurredAt: "Две недели назад",
    relatedTaskIds: ["t-17"],
  },
  {
    id: "decision-old-rules-flag",
    type: "decision",
    title: "Старые правила парсинга отключать через feature flag",
    content: "Отключение старых правил парсинга — только через feature flag, без удаления кода.",
    projectSlug: "invoice-parser",
    projectName: "Invoice Parser",
    source: "workspace",
    sourceLabel: "projects/invoice-parser/DECISIONS.md",
    bucket: "earlier",
    occurredAt: "Две недели назад",
    status: "confirmed",
    relatedTaskIds: ["t-18"],
  },
]

/** Deterministic mock answers. No model calls, no fake reasoning. */
export type AskMemoryAnswer = {
  question: string
  answer: string
  bullets?: string[]
  memoryIds: string[]
}

export const askMemorySuggestions = [
  "Какие решения мы принимали по LTV?",
  "Что изменилось в Contact Center за неделю?",
  "Что мы решили по auth refresh?",
]

export const askMemoryAnswers: AskMemoryAnswer[] = [
  {
    question: "Какие решения мы принимали по LTV?",
    answer: "По LTV Hackathon сохранено 2 решения и 1 факт, влияющий на них:",
    bullets: [
      "SEQ остаётся в ансамбле ради diversity",
      "exp_033 включается с пониженным весом",
      "декабрьская когорта даёт нестабильный прирост",
    ],
    memoryIds: ["decision-seq-diversity", "decision-ensemble-weight", "fact-december-cohort"],
  },
  {
    question: "Что изменилось в Contact Center за неделю?",
    answer: "По Contact Center за последние 7 дней сохранено 4 изменения:",
    bullets: [
      "Codex завершил исправление auth refresh",
      "regression tests прошли 18/18",
      "миграции 2.3 не идемпотентны при повторном запуске",
      "release notes переведены в черновик",
    ],
    memoryIds: ["update-codex-auth-fix", "event-regression-18", "fact-migrations-idempotency", "update-release-notes"],
  },
  {
    question: "Что мы решили по auth refresh?",
    answer: "По auth refresh зафиксированы два решения и результат работы Codex:",
    bullets: [
      "использовать lock для refresh flow",
      "не менять auth provider до релиза",
      "исправление завершено и ждёт проверки",
    ],
    memoryIds: ["decision-lock-refresh", "decision-auth-provider", "update-codex-auth-fix"],
  },
]

export function getMemory(id: string) {
  return memories.find((item) => item.id === id)
}

/** Project options derived from the data so filters never drift. */
export function memoryProjects(items: MemoryItem[]) {
  const seen = new Map<string, string>()
  for (const item of items) {
    if (item.projectSlug && item.projectName) seen.set(item.projectSlug, item.projectName)
  }
  return [...seen].map(([slug, name]) => ({ slug, name }))
}

export function memorySources(items: MemoryItem[]) {
  const seen = new Set<MemorySource>()
  for (const item of items) seen.add(item.source)
  return [...seen]
}

export function recordsLabel(count: number) {
  const mod100 = count % 100
  const mod10 = count % 10
  if (mod100 >= 11 && mod100 <= 14) return `${count} записей`
  if (mod10 === 1) return `${count} запись`
  if (mod10 >= 2 && mod10 <= 4) return `${count} записи`
  return `${count} записей`
}

export function projectsLabel(count: number) {
  const mod100 = count % 100
  const mod10 = count % 10
  if (mod100 >= 11 && mod100 <= 14) return `${count} проектов`
  if (mod10 === 1) return `${count} проект`
  if (mod10 >= 2 && mod10 <= 4) return `${count} проекта`
  return `${count} проектов`
}
