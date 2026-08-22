import type { Priority } from "@/lib/mock-data"

/**
 * Task model. Kept deliberately close to what a real backend would return so
 * the UI can be wired up later without reshaping components.
 */
export type TaskStatus = "backlog" | "ready" | "doing" | "review" | "done"

/** Executors are open-ended on purpose — more agents will exist later. */
export type TaskExecutor = {
  id: string
  name: string
  kind: "human" | "agent"
}

export type ChecklistItem = {
  id: string
  title: string
  done: boolean
}

export type TaskActivityEvent = {
  id: string
  at: string
  text: string
}

/** Live agent run attached to a task. No fabricated progress percentages. */
export type TaskRun = {
  state: "running" | "thinking" | "waiting"
  status: string
  elapsed: string
  lastStep: string
}

export type TaskLink = {
  id: string
  kind: "decision" | "file" | "note"
  label: string
}

export type Task = {
  id: string
  title: string
  description?: string
  projectSlug: string
  projectName: string
  status: TaskStatus
  priority: Priority
  executorId: string
  /** Human-readable bucket used for grouping and display. */
  due?: {
    label: string
    bucket: "overdue" | "today" | "week" | "later"
  }
  checklist?: ChecklistItem[]
  run?: TaskRun
  activity?: TaskActivityEvent[]
  links?: TaskLink[]
  createdAt: string
  updatedAt: string
}

export const taskStatuses: { id: TaskStatus; label: string }[] = [
  { id: "backlog", label: "Бэклог" },
  { id: "ready", label: "Готово к работе" },
  { id: "doing", label: "В работе" },
  { id: "review", label: "На проверке" },
  { id: "done", label: "Завершено" },
]

export const taskStatusLabel: Record<TaskStatus, string> = {
  backlog: "Бэклог",
  ready: "Готово к работе",
  doing: "В работе",
  review: "На проверке",
  done: "Завершено",
}

export const executors: TaskExecutor[] = [
  { id: "me", name: "Я", kind: "human" },
  { id: "hermes", name: "Hermes", kind: "agent" },
  { id: "codex", name: "Codex", kind: "agent" },
]

export const executorById = (id: string) => executors.find((item) => item.id === id)

export const tasks: Task[] = [
  {
    id: "t-01",
    title: "Исправить auth gateway",
    description:
      "Исправить race condition при параллельном обновлении refresh token. Проблема воспроизводится под нагрузкой, когда два запроса обновляют токен одновременно.",
    projectSlug: "contact-center",
    projectName: "Contact Center",
    status: "doing",
    priority: "high",
    executorId: "codex",
    due: { label: "Сегодня, 14:00", bucket: "today" },
    checklist: [
      { id: "c1", title: "Воспроизвести проблему", done: true },
      { id: "c2", title: "Проверить логи", done: true },
      { id: "c3", title: "Исправить refresh flow", done: false },
      { id: "c4", title: "Добавить regression tests", done: false },
    ],
    run: {
      state: "running",
      status: "Выполняет",
      elapsed: "12 мин",
      lastStep: "Запустил regression tests",
    },
    activity: [
      { id: "a1", at: "12:42", text: "Codex запущен" },
      { id: "a2", at: "12:31", text: "Статус изменён Ready → В работе" },
      { id: "a3", at: "11:58", text: "Изменён срок" },
      { id: "a4", at: "Вчера", text: "Задача создана" },
    ],
    links: [
      { id: "l1", kind: "decision", label: "Использовать lock для refresh flow" },
      { id: "l2", kind: "file", label: "auth_gateway.py" },
    ],
    createdAt: "Вчера",
    updatedAt: "12:42",
  },
  {
    id: "t-02",
    title: "Проверить исправление auth gateway",
    description: "Прогнать проверку после того, как Codex закончит правку refresh flow.",
    projectSlug: "contact-center",
    projectName: "Contact Center",
    status: "ready",
    priority: "high",
    executorId: "me",
    due: { label: "Сегодня, 16:00", bucket: "today" },
    checklist: [
      { id: "c1", title: "Прочитать диф", done: false },
      { id: "c2", title: "Проверить тесты локально", done: false },
    ],
    activity: [
      { id: "a1", at: "09:14", text: "Задача создана" },
    ],
    createdAt: "Сегодня",
    updatedAt: "09:14",
  },
  {
    id: "t-03",
    title: "Подготовить релиз 2.3",
    description: "Собрать changelog, проверить миграции и согласовать окно деплоя.",
    projectSlug: "contact-center",
    projectName: "Contact Center",
    status: "ready",
    priority: "medium",
    executorId: "me",
    due: { label: "Чт, 12:00", bucket: "week" },
    checklist: [
      { id: "c1", title: "Собрать changelog", done: true },
      { id: "c2", title: "Согласовать окно деплоя", done: false },
      { id: "c3", title: "Проверить rollback план", done: false },
    ],
    activity: [{ id: "a1", at: "Вчера", text: "Задача создана" }],
    createdAt: "Вчера",
    updatedAt: "Вчера",
  },
  {
    id: "t-04",
    title: "Проверить migration scripts",
    description: "Убедиться, что миграции идемпотентны и не блокируют таблицы надолго.",
    projectSlug: "contact-center",
    projectName: "Contact Center",
    status: "review",
    priority: "medium",
    executorId: "hermes",
    due: { label: "Просрочено", bucket: "overdue" },
    run: {
      state: "thinking",
      status: "Анализирует",
      elapsed: "4 мин",
      lastStep: "Сравнивает планы запросов до и после",
    },
    activity: [
      { id: "a1", at: "10:20", text: "Hermes запущен" },
      { id: "a2", at: "Вчера", text: "Задача создана" },
    ],
    createdAt: "2 дня назад",
    updatedAt: "10:20",
  },
  {
    id: "t-05",
    title: "Обновить документацию API",
    description: "Актуализировать описание эндпоинтов авторизации после правок.",
    projectSlug: "contact-center",
    projectName: "Contact Center",
    status: "backlog",
    priority: "low",
    executorId: "me",
    due: { label: "След. неделя", bucket: "later" },
    createdAt: "3 дня назад",
    updatedAt: "3 дня назад",
  },
  {
    id: "t-06",
    title: "Проверить результат exp_033",
    description: "Сравнить метрики с базовой моделью и решить, стоит ли продолжать ветку.",
    projectSlug: "ltv-hackathon",
    projectName: "LTV Hackathon",
    status: "doing",
    priority: "high",
    executorId: "hermes",
    due: { label: "Сегодня, 10:30", bucket: "today" },
    checklist: [
      { id: "c1", title: "Выгрузить метрики", done: true },
      { id: "c2", title: "Сравнить с baseline", done: false },
    ],
    run: {
      state: "thinking",
      status: "Анализирует",
      elapsed: "8 мин",
      lastStep: "Считает lift по сегментам",
    },
    activity: [
      { id: "a1", at: "10:02", text: "Hermes запущен" },
      { id: "a2", at: "09:40", text: "Статус изменён Ready → В работе" },
    ],
    links: [{ id: "l1", kind: "note", label: "exp_033: ансамбль из 3 моделей" }],
    createdAt: "Вчера",
    updatedAt: "10:02",
  },
  {
    id: "t-07",
    title: "Проанализировать ансамбль",
    description: "Понять, какой из компонентов ансамбля даёт основной вклад.",
    projectSlug: "ltv-hackathon",
    projectName: "LTV Hackathon",
    status: "ready",
    priority: "medium",
    executorId: "me",
    due: { label: "Пт", bucket: "week" },
    createdAt: "Вчера",
    updatedAt: "Вчера",
  },
  {
    id: "t-08",
    title: "Подготовить новый эксперимент",
    description: "Зафиксировать гипотезу и параметры для exp_034.",
    projectSlug: "ltv-hackathon",
    projectName: "LTV Hackathon",
    status: "backlog",
    priority: "low",
    executorId: "me",
    due: { label: "Позже", bucket: "later" },
    createdAt: "2 дня назад",
    updatedAt: "2 дня назад",
  },
  {
    id: "t-09",
    title: "Проверить OCR quality",
    description: "Оценить качество распознавания на новой партии документов.",
    projectSlug: "ocr-registry",
    projectName: "OCR Registry",
    status: "ready",
    priority: "high",
    executorId: "me",
    due: { label: "Сегодня", bucket: "today" },
    checklist: [
      { id: "c1", title: "Отобрать выборку", done: true },
      { id: "c2", title: "Посчитать точность", done: false },
    ],
    activity: [{ id: "a1", at: "08:30", text: "Задача создана" }],
    createdAt: "Сегодня",
    updatedAt: "08:30",
  },
  {
    id: "t-10",
    title: "Проверить новые документы",
    description: "Пройти по очереди необработанных загрузок за неделю.",
    projectSlug: "ocr-registry",
    projectName: "OCR Registry",
    status: "backlog",
    priority: "medium",
    executorId: "me",
    due: { label: "Ср", bucket: "week" },
    createdAt: "Вчера",
    updatedAt: "Вчера",
  },
  {
    id: "t-11",
    title: "Разобрать ошибки распознавания",
    description: "Сгруппировать типовые ошибки и понять, что можно исправить правилами.",
    projectSlug: "ocr-registry",
    projectName: "OCR Registry",
    status: "review",
    priority: "medium",
    executorId: "codex",
    due: { label: "Чт", bucket: "week" },
    activity: [{ id: "a1", at: "Вчера", text: "Codex завершил разбор" }],
    createdAt: "3 дня назад",
    updatedAt: "Вчера",
  },
  {
    id: "t-12",
    title: "Реализовать Tasks UI",
    description: "Список, доска, drawer задачи и мобильная версия.",
    projectSlug: "hermes",
    projectName: "Hermes",
    status: "doing",
    priority: "high",
    executorId: "me",
    due: { label: "Сегодня", bucket: "today" },
    checklist: [
      { id: "c1", title: "Список задач", done: true },
      { id: "c2", title: "Доска", done: true },
      { id: "c3", title: "Drawer задачи", done: false },
      { id: "c4", title: "Мобильная версия", done: false },
    ],
    activity: [
      { id: "a1", at: "11:10", text: "Статус изменён Ready → В работе" },
      { id: "a2", at: "Вчера", text: "Задача создана" },
    ],
    createdAt: "Вчера",
    updatedAt: "11:10",
  },
  {
    id: "t-13",
    title: "Продумать Chats UI",
    description: "Решить, как чаты соотносятся с проектами и задачами.",
    projectSlug: "hermes",
    projectName: "Hermes",
    status: "backlog",
    priority: "medium",
    executorId: "me",
    due: { label: "След. неделя", bucket: "later" },
    createdAt: "2 дня назад",
    updatedAt: "2 дня назад",
  },
  {
    id: "t-14",
    title: "Проверить mobile navigation",
    description: "Пройти основные экраны на узком вьюпорте и поправить попадания по тапу.",
    projectSlug: "hermes",
    projectName: "Hermes",
    status: "review",
    priority: "medium",
    executorId: "me",
    due: { label: "Пт", bucket: "week" },
    createdAt: "Вчера",
    updatedAt: "Вчера",
  },
  {
    id: "t-15",
    title: "Свести отчёт по обращениям",
    description: "Собрать сводку по причинам обращений за месяц.",
    projectSlug: "support-insights",
    projectName: "Support Insights",
    status: "done",
    priority: "medium",
    executorId: "hermes",
    activity: [{ id: "a1", at: "Вчера", text: "Задача закрыта" }],
    createdAt: "4 дня назад",
    updatedAt: "Вчера",
  },
  {
    id: "t-16",
    title: "Проверить теги в выгрузке",
    description: "Убедиться, что теги совпадают со справочником после переноса.",
    projectSlug: "support-insights",
    projectName: "Support Insights",
    status: "backlog",
    priority: "low",
    executorId: "me",
    due: { label: "Позже", bucket: "later" },
    createdAt: "4 дня назад",
    updatedAt: "4 дня назад",
  },
  {
    id: "t-17",
    title: "Разобрать формат счетов от нового поставщика",
    description: "Понять структуру PDF и решить, нужен ли отдельный парсер.",
    projectSlug: "invoice-parser",
    projectName: "Invoice Parser",
    status: "backlog",
    priority: "medium",
    executorId: "me",
    due: { label: "Позже", bucket: "later" },
    createdAt: "Неделю назад",
    updatedAt: "Неделю назад",
  },
  {
    id: "t-18",
    title: "Закрыть старые правила парсинга",
    description: "Убрать правила, которые больше не срабатывают.",
    projectSlug: "invoice-parser",
    projectName: "Invoice Parser",
    status: "done",
    priority: "low",
    executorId: "codex",
    createdAt: "Неделю назад",
    updatedAt: "2 дня назад",
  },
]

export const dueBuckets: { id: "overdue" | "today" | "week" | "later"; label: string }[] = [
  { id: "overdue", label: "Просрочено" },
  { id: "today", label: "Сегодня" },
  { id: "week", label: "На этой неделе" },
  { id: "later", label: "Позже" },
]

export const selectActiveTasks = (items: Task[]) => items.filter((task) => task.status !== "done")
export const selectClosedTasks = (items: Task[]) => items.filter((task) => task.status === "done")
export const selectTodayTasks = (items: Task[]) =>
  items.filter((task) => task.status !== "done" && task.due?.bucket === "today")
export const selectOverdueTasks = (items: Task[]) =>
  items.filter((task) => task.status !== "done" && task.due?.bucket === "overdue")
export const selectMyTodayTasks = (items: Task[]) =>
  selectTodayTasks(items).filter((task) => task.executorId === "me")
export const selectTaskStatusCounts = (items: Task[]) =>
  taskStatuses.reduce<Record<TaskStatus, number>>(
    (counts, status) => ({ ...counts, [status.id]: items.filter((task) => task.status === status.id).length }),
    { backlog: 0, ready: 0, doing: 0, review: 0, done: 0 },
  )

export const taskCounts = {
  active: selectActiveTasks(tasks).length,
  closed: selectClosedTasks(tasks).length,
  today: selectTodayTasks(tasks).length,
  myToday: selectMyTodayTasks(tasks).length,
  overdue: selectOverdueTasks(tasks).length,
}
