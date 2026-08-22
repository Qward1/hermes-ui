import { agents } from "@/lib/agents-data"

/**
 * Agent Pipeline model. Deliberately thin: a plan is an ordered list of steps
 * that reference real agent IDs from the Agents store. There is no mandatory
 * chain — each task carries whatever agents Hermes (or the user) picked.
 */
export type PipelineStage =
  | "idea"
  | "preparing"
  | "ready"
  | "executing"
  | "checking"
  | "review"
  | "done"

export type StepStatus = "pending" | "running" | "done" | "skipped" | "failed"

export type AgentStep = {
  agentId: string
  status: StepStatus
  /** Set once the step actually ran — never pre-filled. */
  startedAt?: string
  endedAt?: string
  /** Last observable action, not internal reasoning. */
  lastStep?: string
  /** Coder-style steps can delegate to a real Codex job. */
  codexJobId?: string
  tokens?: number
}

export type ResourceMode = "economy" | "standard" | "quality"

export type PipelineActivity = {
  id: string
  at: string
  text: string
}

/** A dangerous action that must not proceed without an explicit answer. */
export type PipelineApproval = {
  id: string
  title: string
  detail: string
}

/** Provider limits are optional on purpose: absent means "unknown", not 100%. */
export type ProviderLimit = {
  label: string
  availablePercent: number
}

export type AgentExecution = {
  taskId: string
  stage: PipelineStage
  plan: AgentStep[]
  /** Index into plan. Undefined until launch. */
  currentStep?: number
  resourceMode: ResourceMode
  /** The rough idea as captured, before planning. */
  idea: string
  goal?: string
  deliverables?: string[]
  /** Mock outcome shown at review time. */
  testsResult?: string
  activity: PipelineActivity[]
  pendingApproval?: PipelineApproval
  /** Absent for tasks that never touched a metered provider. */
  providerLimits?: ProviderLimit[]
  /** Set when the user sends work back, so the card can explain the cycle. */
  cycle?: number
  reworkNote?: string
}

export const stages: { id: PipelineStage; label: string }[] = [
  { id: "idea", label: "Идеи" },
  { id: "preparing", label: "Подготовка" },
  { id: "ready", label: "Готово к запуску" },
  { id: "executing", label: "Выполнение" },
  { id: "checking", label: "Проверка" },
  { id: "review", label: "Мой review" },
  { id: "done", label: "Готово" },
]

export const stageLabel: Record<PipelineStage, string> = {
  idea: "Идеи",
  preparing: "Подготовка",
  ready: "Готово к запуску",
  executing: "Выполнение",
  checking: "Проверка",
  review: "Мой review",
  done: "Готово",
}

/** Mobile collapses seven columns into five meaningful tabs. */
export const mobileStageGroups: { id: string; label: string; stages: PipelineStage[] }[] = [
  { id: "idea", label: "Идеи", stages: ["idea"] },
  { id: "prep", label: "Подготовка", stages: ["preparing", "ready"] },
  { id: "exec", label: "Выполнение", stages: ["executing", "checking"] },
  { id: "review", label: "Review", stages: ["review"] },
  { id: "done", label: "Готово", stages: ["done"] },
]

export const resourceModes: { id: ResourceMode; label: string; hint: string }[] = [
  { id: "economy", label: "Экономно", hint: "Меньше шагов, более простые модели" },
  { id: "standard", label: "Стандартно", hint: "Баланс качества и расхода" },
  { id: "quality", label: "Максимум качества", hint: "Сильные модели, глубокая проверка" },
]

export const resourceModeLabel: Record<ResourceMode, string> = {
  economy: "Экономно",
  standard: "Стандартно",
  quality: "Максимум качества",
}

export const stepStatusLabel: Record<StepStatus, string> = {
  pending: "Ожидает",
  running: "Работает",
  done: "Завершено",
  skipped: "Пропущен",
  failed: "Ошибка",
}

/** Agents available for planning: the orchestrator itself is not a plan step. */
export const plannableAgents = () => agents.filter((agent) => !agent.locked)

export const agentName = (id: string) => agents.find((agent) => agent.id === id)?.name ?? id

/** Renders a plan as "Analyzer → Coder → Tester". */
export function planChainLabel(plan: AgentStep[]): string {
  return plan
    .filter((step) => step.status !== "skipped")
    .map((step) => agentName(step.agentId))
    .join(" → ")
}

export const executions: AgentExecution[] = [
  {
    taskId: "t-01",
    stage: "executing",
    idea: "Под нагрузкой ловим 401 при параллельном обновлении токена.",
    goal: "Убрать race condition в refresh flow и закрыть его тестами.",
    deliverables: ["Исправленный refresh flow", "Regression tests", "Короткое описание причины"],
    resourceMode: "standard",
    currentStep: 1,
    plan: [
      {
        agentId: "analyzer",
        status: "done",
        startedAt: "12:18",
        endedAt: "12:31",
        lastStep: "Определил источник race condition",
        tokens: 4100,
      },
      {
        agentId: "coder",
        status: "running",
        startedAt: "12:32",
        lastStep: "Запустил regression tests",
        codexJobId: "job-001",
        tokens: 18700,
      },
      { agentId: "tester", status: "pending" },
      { agentId: "reviewer", status: "pending" },
    ],
    activity: [
      { id: "e1", at: "12:44", text: "Coder изменил 3 файла" },
      { id: "e2", at: "12:32", text: "Передано Coder" },
      { id: "e3", at: "12:31", text: "Analyzer завершил анализ" },
      { id: "e4", at: "12:18", text: "План запущен" },
    ],
    providerLimits: [
      { label: "Codex", availablePercent: 72 },
      { label: "Weekly", availablePercent: 61 },
    ],
  },
  {
    taskId: "t-06",
    stage: "executing",
    idea: "Непонятно, какой компонент ансамбля даёт основной вклад в exp_033.",
    goal: "Понять вклад компонентов и решить, продолжать ли ветку.",
    deliverables: ["Сравнение с baseline", "Вывод по ветке"],
    resourceMode: "standard",
    currentStep: 0,
    plan: [
      {
        agentId: "analyzer",
        status: "running",
        startedAt: "10:02",
        lastStep: "Считает lift по сегментам",
        tokens: 6200,
      },
      { agentId: "researcher", status: "pending" },
    ],
    activity: [
      { id: "l1", at: "10:02", text: "План запущен" },
      { id: "l2", at: "09:58", text: "План согласован: Analyzer → Researcher" },
    ],
    providerLimits: [{ label: "Weekly", availablePercent: 61 }],
  },
  {
    taskId: "t-04",
    stage: "checking",
    idea: "Перед релизом 2.3 надо убедиться, что миграции не блокируют таблицы.",
    goal: "Проверить идемпотентность миграций и найти блокирующие операции.",
    deliverables: ["Отчёт по блокировкам", "Решение по окну деплоя"],
    resourceMode: "quality",
    currentStep: 1,
    plan: [
      {
        agentId: "analyzer",
        status: "done",
        startedAt: "09:40",
        endedAt: "10:16",
        lastStep: "Сравнил планы запросов",
        tokens: 7400,
      },
      {
        agentId: "tester",
        status: "running",
        startedAt: "10:20",
        lastStep: "Прогоняет миграции на копии базы",
        tokens: 3100,
      },
    ],
    activity: [
      { id: "m1", at: "10:20", text: "Передано Tester" },
      { id: "m2", at: "10:16", text: "Analyzer завершил анализ" },
      { id: "m3", at: "09:40", text: "План запущен" },
    ],
    pendingApproval: {
      id: "ap-1",
      title: "Применить миграции на production",
      detail: "Tester просит применить миграции на production перед окном деплоя.",
    },
    providerLimits: [{ label: "Weekly", availablePercent: 61 }],
  },
  {
    taskId: "t-11",
    stage: "review",
    idea: "Нужно понять, какие ошибки распознавания можно закрыть правилами.",
    goal: "Сгруппировать типовые ошибки OCR и предложить правила.",
    deliverables: ["Группировка ошибок", "Список правил", "Прогон на выборке"],
    resourceMode: "standard",
    plan: [
      { agentId: "analyzer", status: "done", startedAt: "Вчера", endedAt: "Вчера", lastStep: "Сгруппировал ошибки", tokens: 4100 },
      { agentId: "coder", status: "done", startedAt: "Вчера", endedAt: "Вчера", lastStep: "Добавил правила разбора", codexJobId: "job-004", tokens: 18700 },
      { agentId: "tester", status: "done", startedAt: "Вчера", endedAt: "Вчера", lastStep: "Прогнал тесты на выборке", tokens: 5400 },
    ],
    testsResult: "18/18",
    activity: [
      { id: "r1", at: "Вчера, 18:02", text: "Tester завершил проверку" },
      { id: "r2", at: "Вчера, 17:20", text: "Передано Tester" },
      { id: "r3", at: "Вчера, 16:44", text: "Coder изменил 2 файла" },
    ],
    providerLimits: [{ label: "Weekly", availablePercent: 61 }],
  },
  {
    taskId: "t-14",
    stage: "review",
    idea: "Проверить, что мобильная навигация нигде не ломается.",
    goal: "Пройти основные экраны на узком вьюпорте и поправить тапы.",
    deliverables: ["Список проблем", "Исправления"],
    resourceMode: "economy",
    plan: [
      { agentId: "tester", status: "done", startedAt: "Вчера", endedAt: "Вчера", lastStep: "Прошёл основные экраны", tokens: 3200 },
    ],
    testsResult: "12/12",
    activity: [{ id: "n1", at: "Вчера", text: "Tester завершил проверку" }],
  },
  {
    taskId: "t-03",
    stage: "ready",
    idea: "Собрать релиз 2.3: changelog, миграции, окно деплоя.",
    goal: "Подготовить релиз так, чтобы деплой прошёл без сюрпризов.",
    deliverables: ["Changelog", "Проверенные миграции", "Rollback план"],
    resourceMode: "standard",
    plan: [
      { agentId: "analyzer", status: "pending" },
      { agentId: "coder", status: "pending" },
      { agentId: "tester", status: "pending" },
      { agentId: "reviewer", status: "pending" },
    ],
    activity: [{ id: "p1", at: "11:04", text: "Hermes предложил план" }],
    providerLimits: [
      { label: "Codex", availablePercent: 72 },
      { label: "Weekly", availablePercent: 61 },
    ],
  },
  {
    taskId: "t-07",
    stage: "preparing",
    idea: "Хочу понять, какой из компонентов ансамбля реально работает.",
    goal: "Разложить ансамбль на компоненты и оценить вклад каждого.",
    deliverables: ["Вклад по компонентам", "Рекомендация"],
    resourceMode: "standard",
    plan: [
      { agentId: "researcher", status: "pending" },
      { agentId: "analyzer", status: "pending" },
    ],
    activity: [{ id: "q1", at: "Вчера", text: "Hermes предложил план" }],
  },
  {
    taskId: "t-08",
    stage: "idea",
    idea: "Зафиксировать гипотезу и параметры для exp_034.",
    resourceMode: "standard",
    plan: [],
    activity: [],
  },
  {
    taskId: "t-13",
    stage: "idea",
    idea: "Решить, как чаты соотносятся с проектами и задачами.",
    resourceMode: "standard",
    plan: [],
    activity: [],
  },
  {
    taskId: "t-17",
    stage: "idea",
    idea: "Понять структуру PDF нового поставщика и нужен ли отдельный парсер.",
    resourceMode: "standard",
    plan: [],
    activity: [],
  },
  {
    taskId: "t-15",
    stage: "done",
    idea: "Собрать сводку по причинам обращений за месяц.",
    goal: "Свести обращения по причинам и показать основные группы.",
    deliverables: ["Сводка по причинам"],
    resourceMode: "economy",
    plan: [
      { agentId: "researcher", status: "done", startedAt: "Вчера", endedAt: "Вчера", lastStep: "Собрал выгрузку", tokens: 5200 },
      { agentId: "analyzer", status: "done", startedAt: "Вчера", endedAt: "Вчера", lastStep: "Сгруппировал причины", tokens: 6100 },
    ],
    testsResult: "—",
    activity: [{ id: "d1", at: "Вчера", text: "Результат принят" }],
  },
]

/**
 * Deterministic mock proposal. Picks agents by the shape of the work, so
 * different tasks get different chains instead of one hardcoded pipeline.
 */
export function proposePlan(input: { title: string; idea: string }): {
  goal: string
  deliverables: string[]
  plan: AgentStep[]
  reasons: { agentId: string; reason: string }[]
} {
  const text = `${input.title} ${input.idea}`.toLowerCase()
  const isResearch = /исследов|понять|разобра|сравн|гипотез|подход|формат|структур/.test(text)
  const isCode = /исправ|реализ|код|api|скрипт|парсер|ui|миграц|тест|refactor|баг/.test(text)
  const isRisky = /релиз|деплой|production|prod|миграц/.test(text)

  const reasons: { agentId: string; reason: string }[] = []

  if (isResearch) {
    reasons.push({ agentId: "researcher", reason: "собрать информацию и варианты" })
    reasons.push({ agentId: "analyzer", reason: "сравнить и сделать вывод" })
  } else {
    reasons.push({ agentId: "analyzer", reason: "уточнить требования" })
  }

  if (isCode) {
    reasons.push({ agentId: "coder", reason: "реализовать" })
    reasons.push({ agentId: "tester", reason: "проверить" })
  }

  if (isRisky) {
    reasons.push({ agentId: "reviewer", reason: "финальная проверка перед релизом" })
  }

  const goal = isResearch
    ? "Разобраться в вопросе и дать понятный вывод."
    : isCode
      ? "Внести изменение и убедиться, что оно не ломает существующее поведение."
      : "Довести задачу до понятного результата."

  const deliverables = isResearch
    ? ["Короткая сводка", "Рекомендация"]
    : isCode
      ? ["Изменения в коде", "Пройденные тесты", "Описание изменений"]
      : ["Результат", "Короткое описание"]

  return {
    goal,
    deliverables,
    plan: reasons.map((entry) => ({ agentId: entry.agentId, status: "pending" as StepStatus })),
    reasons,
  }
}

export const totalTokens = (plan: AgentStep[]) =>
  plan.reduce((sum, step) => sum + (step.tokens ?? 0), 0)

export function formatTokens(value: number): string {
  if (value === 0) return "0"
  if (value < 1000) return `${value}`
  return `${(value / 1000).toFixed(1)}k`
}

/** Cards live in stages; this keeps the "needs me" filter honest. */
export function needsAttention(execution: AgentExecution): boolean {
  return (
    Boolean(execution.pendingApproval) ||
    execution.stage === "review" ||
    execution.stage === "ready" ||
    execution.stage === "idea"
  )
}
