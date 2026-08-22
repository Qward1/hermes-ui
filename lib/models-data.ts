export type ProviderId = "auto" | "openai" | "polza"
export type ModelId = "auto" | "gpt-5.2" | "gpt-5.2-codex" | "gpt-5-mini" | "terra" | "sol"
export type EffortId = "auto" | "low" | "medium" | "high" | "xhigh"

export type ModelPreference = {
  providerId: ProviderId
  modelId: ModelId
  effort: EffortId
}

export type ModelDefinition = {
  id: ModelId
  providerId: Exclude<ProviderId, "auto">
  name: string
  description: string
  efforts: EffortId[]
}

export const providers = [
  { id: "openai" as const, name: "OpenAI", state: "connected" as const, detail: "Авторизован через Codex / Hermes" },
  { id: "polza" as const, name: "polza.ai", state: "unconfigured" as const, detail: "Не настроен" },
]

export const models: ModelDefinition[] = [
  { id: "gpt-5.2", providerId: "openai", name: "GPT-5.2", description: "Основная модель для диалогов и анализа", efforts: ["low", "medium", "high"] },
  { id: "gpt-5.2-codex", providerId: "openai", name: "GPT-5.2 Codex", description: "Разработка, терминал и изменения кода", efforts: ["low", "medium", "high", "xhigh"] },
  { id: "gpt-5-mini", providerId: "openai", name: "GPT-5 mini", description: "Быстрые фоновые операции", efforts: ["low", "medium"] },
  { id: "terra", providerId: "polza", name: "Terra", description: "Каталог polza.ai", efforts: ["medium", "high"] },
  { id: "sol", providerId: "polza", name: "Sol", description: "Каталог polza.ai", efforts: ["low", "medium"] },
]

export const effortLabels: Record<EffortId, string> = {
  auto: "Авто",
  low: "Низкое",
  medium: "Среднее",
  high: "Высокое",
  xhigh: "Максимальное",
}

export const assignmentLabels: Record<string, string> = {
  "main-chat": "Основной чат",
  hermes: "Hermes",
  analyzer: "Analyzer",
  researcher: "Researcher",
  coder: "Coder",
  tester: "Tester",
  reviewer: "Reviewer",
  "memory-summary": "Сводки памяти",
  "kanban-plan": "Декомпозиция Kanban",
}

export const initialAssignments: Record<string, ModelPreference> = {
  "main-chat": { providerId: "auto", modelId: "auto", effort: "auto" },
  hermes: { providerId: "auto", modelId: "auto", effort: "auto" },
  analyzer: { providerId: "openai", modelId: "gpt-5.2", effort: "high" },
  researcher: { providerId: "auto", modelId: "auto", effort: "auto" },
  coder: { providerId: "openai", modelId: "gpt-5.2-codex", effort: "high" },
  tester: { providerId: "auto", modelId: "auto", effort: "auto" },
  reviewer: { providerId: "openai", modelId: "gpt-5.2", effort: "high" },
  "memory-summary": { providerId: "openai", modelId: "gpt-5-mini", effort: "low" },
  "kanban-plan": { providerId: "auto", modelId: "auto", effort: "auto" },
}

export const usage = {
  total: "184.6k tokens",
  period: "сегодня",
  models: [
    { modelId: "gpt-5.2-codex" as ModelId, value: "92.4k" },
    { modelId: "gpt-5.2" as ModelId, value: "71.8k" },
    { modelId: "gpt-5-mini" as ModelId, value: "20.4k" },
  ],
}

export const providerLimits = [
  { label: "5 часов", availablePercent: 64 },
  { label: "Неделя", availablePercent: 81 },
]

export const resourcePolicy: Record<string, { title: string; detail: string }> = {
  economy: { title: "Экономия", detail: "Auto предпочитает GPT-5 mini и низкое усилие." },
  standard: { title: "Стандарт", detail: "Auto балансирует GPT-5.2 и среднее усилие." },
  quality: { title: "Качество", detail: "Auto разрешает GPT-5.2 / Codex и высокое усилие." },
}

export function modelById(id: ModelId) {
  return models.find((model) => model.id === id)
}

export function preferenceLabel(preference: ModelPreference): string {
  if (preference.modelId === "auto") return "Авто"
  return modelById(preference.modelId)?.name ?? preference.modelId
}

export function normalizePreference(preference: ModelPreference): ModelPreference {
  if (preference.modelId === "auto" || preference.providerId === "auto") {
    return { providerId: "auto", modelId: "auto", effort: "auto" }
  }
  const model = modelById(preference.modelId)
  if (!model) return { providerId: "auto", modelId: "auto", effort: "auto" }
  const effort = preference.effort === "auto" || model.efforts.includes(preference.effort) ? preference.effort : model.efforts[0]
  return { providerId: model.providerId, modelId: model.id, effort }
}
