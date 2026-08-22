export type Priority = "high" | "medium" | "low"
export type TaskState = "todo" | "doing" | "done"

export const priorityLabel: Record<Priority, string> = {
  high: "Высокий",
  medium: "Средний",
  low: "Низкий",
}

export type Project = "Contact Center" | "LTV Hackathon" | "OCR Registry" | "Hermes"

export type AttentionItem = {
  id: string
  project: Project
  action: string
  reason: string
  priority: Priority
  due?: string
  overdue?: boolean
}

export type TodayTask = {
  id: string
  title: string
  project: Project
  state: TaskState
  time?: string
  priority?: Priority
}

export type ActiveWorkItem = {
  id: string
  agent: "Codex" | "Hermes"
  title: string
  project?: Project
  status: string
  elapsed: string
  lastStep: string
  /** Drives the status dot only. Agent work has no honest percentage. */
  state: "running" | "thinking" | "waiting"
}

export type Reminder = {
  id: string
  at: string
  label: string
  title: string
  soon?: boolean
}

export type ActivityEvent = {
  id: string
  at: string
  kind: "codex" | "memory" | "task" | "automation"
  title: string
  project: Project
}

export const attentionItems: AttentionItem[] = [
  {
    id: "att-1",
    project: "Contact Center",
    action: "Проверить исправление auth gateway",
    reason: "Codex подготовил патч, нужна ваша проверка",
    priority: "high",
    due: "до 14:00",
  },
  {
    id: "att-2",
    project: "LTV Hackathon",
    action: "Результат нового эксперимента готов",
    reason: "exp_033 завершился, метрики выросли на 4.2%",
    priority: "medium",
    due: "сегодня",
  },
  {
    id: "att-3",
    project: "OCR Registry",
    action: "Проверка качества просрочена",
    reason: "42 документа ждут ручной валидации",
    priority: "high",
    due: "вчера",
    overdue: true,
  },
]

export const todayTasks: TodayTask[] = [
  {
    id: "task-1",
    title: "Проверить результат exp_033",
    project: "LTV Hackathon",
    state: "doing",
    time: "10:30",
    priority: "high",
  },
  {
    id: "task-2",
    title: "Подготовить Contact Center к релизу",
    project: "Contact Center",
    state: "todo",
    time: "13:00",
    priority: "high",
  },
  {
    id: "task-3",
    title: "Проверить новые OCR документы",
    project: "OCR Registry",
    state: "todo",
    time: "16:00",
  },
  {
    id: "task-4",
    title: "Описать схему памяти для Hermes",
    project: "Hermes",
    state: "todo",
    priority: "medium",
  },
  {
    id: "task-5",
    title: "Согласовать метрики с командой роста",
    project: "LTV Hackathon",
    state: "done",
    time: "09:15",
  },
]

export const activeWork: ActiveWorkItem[] = [
  {
    id: "work-1",
    agent: "Codex",
    title: "Исправление auth refresh",
    project: "Contact Center",
    status: "Выполняет",
    elapsed: "12 мин",
    lastStep: "Запустил regression tests",
    state: "running",
  },
  {
    id: "work-2",
    agent: "Hermes",
    title: "Анализирует результаты LTV эксперимента",
    project: "LTV Hackathon",
    status: "Анализирует",
    elapsed: "4 мин",
    lastStep: "Сравнивает когорты по неделям",
    state: "thinking",
  },
]

export const reminders: Reminder[] = [
  { id: "rem-1", at: "15:00", label: "15:00", title: "Проверить deployment", soon: true },
  { id: "rem-2", at: "18:30", label: "18:30", title: "Вернуться к LTV эксперименту" },
  { id: "rem-3", at: "tomorrow", label: "Завтра", title: "Позвонить по OCR проекту" },
  { id: "rem-4", at: "tomorrow", label: "Завтра", title: "Ревью планов на неделю" },
]

export const recentActivity: ActivityEvent[] = [
  { id: "act-1", at: "12:42", kind: "codex", title: "Codex завершил задачу", project: "Contact Center" },
  { id: "act-2", at: "11:18", kind: "memory", title: "Сохранено решение", project: "LTV Hackathon" },
  { id: "act-3", at: "10:05", kind: "task", title: "Завершена задача", project: "OCR Registry" },
  { id: "act-4", at: "09:31", kind: "automation", title: "Утренний дайджест собран", project: "Hermes" },
  { id: "act-5", at: "08:58", kind: "codex", title: "Codex открыл ветку fix/auth-refresh", project: "Contact Center" },
]
