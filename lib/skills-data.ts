import { agents, type AgentTool } from "@/lib/agents-data"
import { projects } from "@/lib/projects-data"

/**
 * Skills and Workflows are separate concepts and must not be conflated:
 *
 * - Skill    — a reusable capability: instructions plus the tools it needs.
 * - Workflow — a reusable multi-step process that may use several skills/agents.
 * - Automation (existing section) — when something runs.
 *
 * Nothing here knows about scheduling; that stays in Automations.
 */

/** Where a skill came from. Never shown as a filesystem path or internal id. */
export type SkillSource = "builtin" | "user" | "hermes"

export const skillSourceLabel: Record<SkillSource, string> = {
  builtin: "Встроенный",
  user: "Пользовательский",
  hermes: "Создан Hermes",
}

/** Short form used inside dense list rows. */
export const skillSourceShort: Record<SkillSource, string> = {
  builtin: "Встроенный",
  user: "Мой",
  hermes: "Hermes",
}

export type SkillUsage = {
  id: string
  /** Human-readable, e.g. "Сегодня, 12:40". */
  at: string
  /** Who ran it — an agent name, kept as free text for mock data. */
  by: string
  text: string
  projectSlug?: string
}

/** Secondary detail: files that back the skill. Display only. */
export type SkillFile = {
  name: string
  note?: string
}

export type Skill = {
  id: string
  name: string
  /** One line for the list. */
  description: string
  /** Longer human explanation for "Когда использовать". */
  whenToUse: string
  /** Editable body. Plain prose, never YAML or config internals. */
  instructions: string
  source: SkillSource
  enabled: boolean
  /** Agent ids from the Agents dataset — no duplicate agent records. */
  agentIds: string[]
  tools: AgentTool[]
  files?: SkillFile[]
  usage: SkillUsage[]
  lastUsedAt?: string
  /** Project slugs from the Projects dataset. Empty means every project. */
  projectSlugs: string[]
}

export const skillFilters = [
  { id: "all", label: "Все" },
  { id: "builtin", label: "Встроенные" },
  { id: "user", label: "Мои" },
  { id: "hermes", label: "Hermes" },
] as const

export type SkillFilter = (typeof skillFilters)[number]["id"]

export const skills: Skill[] = [
  {
    id: "prompt-optimizer",
    name: "Prompt Optimizer",
    description: "Оптимизация и структурирование промптов",
    whenToUse:
      "Когда задача описана размыто и её нужно превратить в понятную инструкцию, не потеряв исходный смысл и ограничения.",
    instructions:
      "Разбери запрос на цель, контекст и ограничения. Перепиши его короче и однозначнее. Сохрани все явные ограничения и не добавляй новых требований от себя. Если чего-то не хватает — задай один уточняющий вопрос вместо догадок.",
    source: "hermes",
    enabled: true,
    agentIds: ["hermes", "analyzer"],
    tools: ["Context", "Files"],
    files: [{ name: "SKILL.md" }, { name: "scripts/normalize.py", note: "нормализация текста" }],
    lastUsedAt: "Сегодня, 12:40",
    projectSlugs: [],
    usage: [
      { id: "pu-1", at: "Сегодня, 12:40", by: "Hermes", text: "Переписал постановку задачи по auth refresh", projectSlug: "contact-center" },
      { id: "pu-2", at: "Вчера, 17:05", by: "Analyzer", text: "Уточнил формулировку гипотезы exp_033", projectSlug: "ltv-hackathon" },
      { id: "pu-3", at: "Вчера, 11:20", by: "Hermes", text: "Собрал инструкцию для парсера PDF", projectSlug: "invoice-parser" },
    ],
  },
  {
    id: "codex-handoff",
    name: "Codex",
    description: "Передача coding-задач Codex",
    whenToUse:
      "Когда изменение нужно реально написать в коде: подготовить задание для Codex, дождаться результата и вернуть его в задачу.",
    instructions:
      "Сформулируй задание в терминах файлов и ожидаемого поведения. Приложи ссылки на релевантные места в репозитории. После выполнения проверь diff и опиши, что изменилось, простым языком.",
    source: "builtin",
    enabled: true,
    agentIds: ["coder"],
    tools: ["Codex", "Files", "Terminal"],
    files: [{ name: "SKILL.md" }],
    lastUsedAt: "Сегодня, 12:44",
    projectSlugs: [],
    usage: [
      { id: "cu-1", at: "Сегодня, 12:44", by: "Coder", text: "Изменил 3 файла в auth gateway", projectSlug: "contact-center" },
      { id: "cu-2", at: "Вчера, 16:44", by: "Coder", text: "Добавил правила разбора OCR", projectSlug: "ocr-registry" },
    ],
  },
  {
    id: "docker-harbor",
    name: "Docker → Harbor",
    description: "Сборка, tag и публикация Docker image",
    whenToUse:
      "Когда нужно собрать образ, поставить корректный tag и отправить его в Harbor, не вспоминая команды каждый раз.",
    instructions:
      "Собери образ из корня репозитория. Tag формируй как <service>:<version>. Публикуй в Harbor только после успешных тестов. Если push не прошёл — не повторяй молча, сообщи причину.",
    source: "user",
    enabled: true,
    agentIds: ["coder", "tester"],
    tools: ["Terminal", "Files"],
    files: [{ name: "SKILL.md" }, { name: "scripts/build.sh" }],
    lastUsedAt: "Вчера",
    projectSlugs: ["hermes", "contact-center"],
    usage: [
      { id: "du-1", at: "Вчера, 19:10", by: "Coder", text: "Опубликовал hermes-api:2.3.0", projectSlug: "hermes" },
      { id: "du-2", at: "На прошлой неделе", by: "Coder", text: "Опубликовал hermes-api:2.2.4", projectSlug: "hermes" },
    ],
  },
  {
    id: "web-research",
    name: "Web Research",
    description: "Поиск и анализ информации",
    whenToUse: "Когда нужно собрать внешние источники, сравнить варианты и коротко изложить выводы.",
    instructions:
      "Собери источники по теме, отбрось повторы и рекламу. Для каждого варианта зафиксируй, чем он отличается. В конце дай короткий вывод и оставь ссылки, чтобы решение можно было проверить.",
    source: "builtin",
    enabled: true,
    agentIds: ["researcher", "hermes"],
    tools: ["Web", "Context"],
    files: [{ name: "SKILL.md" }],
    lastUsedAt: "Сегодня, 10:02",
    projectSlugs: [],
    usage: [
      { id: "wu-1", at: "Сегодня, 10:02", by: "Researcher", text: "Собрал подходы к ансамблям", projectSlug: "ltv-hackathon" },
      { id: "wu-2", at: "Вчера", by: "Researcher", text: "Сравнил OCR-движки", projectSlug: "ocr-registry" },
    ],
  },
  {
    id: "code-review",
    name: "Code Review",
    description: "Проверка изменений и потенциальных проблем",
    whenToUse: "Перед релизом или после крупного изменения, когда важно поймать риски до продакшена.",
    instructions:
      "Пройди diff по файлам. Отмечай только то, что действительно влияет на поведение, безопасность или производительность. Не спорь о стиле, если это не мешает читать код.",
    source: "hermes",
    enabled: true,
    agentIds: ["reviewer", "analyzer"],
    tools: ["Files", "Context"],
    files: [{ name: "SKILL.md" }],
    lastUsedAt: "Вчера, 18:02",
    projectSlugs: [],
    usage: [
      { id: "ru-1", at: "Вчера, 18:02", by: "Reviewer", text: "Проверил изменения перед релизом 2.3", projectSlug: "contact-center" },
    ],
  },
  {
    id: "test-runner",
    name: "Test Runner",
    description: "Прогон тестов и разбор падений",
    whenToUse: "Когда нужно убедиться, что изменение не сломало существующее поведение.",
    instructions:
      "Запусти релевантный набор тестов, а не всё подряд. При падении покажи минимальный воспроизводимый случай и предположение о причине.",
    source: "builtin",
    enabled: true,
    agentIds: ["tester"],
    tools: ["Terminal", "Files"],
    lastUsedAt: "Сегодня, 10:20",
    projectSlugs: [],
    usage: [
      { id: "tu-1", at: "Сегодня, 10:20", by: "Tester", text: "Прогнал миграции на копии базы", projectSlug: "contact-center" },
    ],
  },
  {
    id: "release-notes",
    name: "Release Notes",
    description: "Сборка changelog из выполненных задач",
    whenToUse: "Когда релиз собран и нужно объяснить изменения человеческим языком.",
    instructions:
      "Возьми закрытые задачи релиза, сгруппируй по смыслу, а не по типу коммита. Пиши так, чтобы понял человек, который не читал код.",
    source: "user",
    enabled: true,
    agentIds: ["hermes"],
    tools: ["Context", "Files"],
    lastUsedAt: "Вчера",
    projectSlugs: ["contact-center"],
    usage: [{ id: "reu-1", at: "Вчера", by: "Hermes", text: "Собрал черновик release notes 2.3", projectSlug: "contact-center" }],
  },
  {
    id: "data-summary",
    name: "Data Summary",
    description: "Сведение выгрузок в короткую сводку",
    whenToUse: "Когда есть сырая выгрузка и нужен короткий вывод, а не таблица на сто строк.",
    instructions:
      "Определи, какой вопрос закрывает выгрузка. Сведи данные по этому вопросу, покажи основные группы и отклонения. Не придумывай цифры, которых нет.",
    source: "builtin",
    enabled: true,
    agentIds: ["analyzer", "researcher"],
    tools: ["Context", "Files"],
    lastUsedAt: "Вчера",
    projectSlugs: [],
    usage: [{ id: "su-1", at: "Вчера", by: "Analyzer", text: "Свёл обращения по причинам за месяц", projectSlug: "support-insights" }],
  },
  {
    id: "migration-check",
    name: "Migration Check",
    description: "Проверка миграций на блокировки",
    whenToUse: "Перед деплоем, когда миграции могут заблокировать таблицы под нагрузкой.",
    instructions:
      "Прогони миграции на копии базы. Найди операции, которые берут тяжёлые блокировки. Предложи безопасный порядок и окно применения.",
    source: "hermes",
    enabled: true,
    agentIds: ["tester", "analyzer"],
    tools: ["Terminal", "Files"],
    lastUsedAt: "Сегодня, 10:16",
    projectSlugs: ["contact-center"],
    usage: [{ id: "mu-1", at: "Сегодня, 10:16", by: "Analyzer", text: "Сравнил планы запросов", projectSlug: "contact-center" }],
  },
  {
    id: "pdf-parse",
    name: "PDF Parsing",
    description: "Разбор структуры PDF и извлечение полей",
    whenToUse: "Когда приходит новый формат документа и нужно понять, извлекается ли он существующим парсером.",
    instructions:
      "Определи структуру документа: таблицы, колонки, повторяющиеся блоки. Проверь, покрывает ли текущий парсер этот формат. Если нет — опиши, что именно ломается.",
    source: "user",
    enabled: true,
    agentIds: ["analyzer", "coder"],
    tools: ["Files", "Terminal"],
    lastUsedAt: "На прошлой неделе",
    projectSlugs: ["invoice-parser", "ocr-registry"],
    usage: [{ id: "pdu-1", at: "На прошлой неделе", by: "Analyzer", text: "Разобрал формат нового поставщика", projectSlug: "invoice-parser" }],
  },
  {
    id: "meeting-digest",
    name: "Meeting Digest",
    description: "Короткая выжимка из встречи",
    whenToUse: "Когда после встречи нужно зафиксировать решения и следующие шаги, а не расшифровку.",
    instructions: "Вытащи решения, ответственных и сроки. Всё остальное отбрось. Пиши тезисами.",
    source: "builtin",
    enabled: false,
    agentIds: ["hermes"],
    tools: ["Context"],
    projectSlugs: [],
    usage: [],
  },
  {
    id: "ui-check",
    name: "UI Check",
    description: "Проверка вёрстки на узких экранах",
    whenToUse: "Когда изменения затрагивают интерфейс и нужно пройти основные экраны на мобильном вьюпорте.",
    instructions:
      "Пройди ключевые экраны на узком вьюпорте. Проверь тапы, переносы текста и переполнение. Фиксируй только реальные проблемы, а не вкусовые.",
    source: "user",
    enabled: true,
    agentIds: ["tester"],
    tools: ["Web", "Files"],
    lastUsedAt: "Вчера",
    projectSlugs: ["hermes"],
    usage: [{ id: "uu-1", at: "Вчера", by: "Tester", text: "Прошёл основные экраны", projectSlug: "hermes" }],
  },
]

/**
 * A skill Hermes wants to save from repeated work. Nothing exists until the
 * user confirms — this is a proposal, not a record.
 */
export type SkillProposal = {
  id: string
  name: string
  description: string
  reason: string
  whenToUse: string
  instructions: string
  agentIds: string[]
  tools: AgentTool[]
  steps: string[]
}

export const skillProposals: SkillProposal[] = [
  {
    id: "prop-docker-release",
    name: "Docker → Harbor Release",
    description: "Полный цикл релиза образа с проверкой",
    reason: "Вы использовали похожий процесс несколько раз.",
    whenToUse: "Когда нужно выпустить новый образ сервиса и убедиться, что он поднимается в Harbor.",
    instructions:
      "Прогони тесты. Собери образ. Поставь tag по версии релиза. Опубликуй в Harbor. Проверь, что образ доступен и запускается.",
    agentIds: ["coder", "tester"],
    tools: ["Terminal", "Files"],
    steps: ["Прогнать тесты", "Собрать образ", "Tag по версии", "Push в Harbor", "Проверить результат"],
  },
]

// ---------------------------------------------------------------------------
// Workflows
// ---------------------------------------------------------------------------

export type WorkflowStep = {
  id: string
  /** Agent id from the Agents dataset. */
  agentId: string
  /** What this step actually does, in human language. */
  title: string
  /** Optional extra instruction for this step only. */
  instruction?: string
  /** Skill id this step leans on, if any. */
  skillId?: string
}

export type WorkflowRun = {
  id: string
  at: string
  outcome: "done" | "failed" | "stopped"
  note?: string
}

export type Workflow = {
  id: string
  name: string
  description: string
  steps: WorkflowStep[]
  /** Empty means every project. */
  projectSlugs: string[]
  runs: WorkflowRun[]
  lastRunAt?: string
}

export const workflowFilters = [
  { id: "all", label: "Все" },
  { id: "recent", label: "Последние" },
  { id: "project", label: "По проекту" },
] as const

export type WorkflowFilter = (typeof workflowFilters)[number]["id"]

export const workflows: Workflow[] = [
  {
    id: "build-push-docker",
    name: "Build & Push Docker",
    description: "Собрать образ, опубликовать в Harbor и убедиться, что он поднимается.",
    projectSlugs: ["hermes", "contact-center"],
    lastRunAt: "вчера",
    steps: [
      { id: "bpd-1", agentId: "tester", title: "Проверить tests", skillId: "test-runner", instruction: "Только релевантный набор, не весь прогон." },
      { id: "bpd-2", agentId: "coder", title: "Собрать Docker image", skillId: "docker-harbor" },
      { id: "bpd-3", agentId: "coder", title: "Tag и push в Harbor", skillId: "docker-harbor" },
      { id: "bpd-4", agentId: "tester", title: "Проверить результат", instruction: "Образ должен подниматься с чистого окружения." },
    ],
    runs: [
      { id: "bpd-r1", at: "Вчера, 19:10", outcome: "done", note: "hermes-api:2.3.0" },
      { id: "bpd-r2", at: "На прошлой неделе", outcome: "done", note: "hermes-api:2.2.4" },
      { id: "bpd-r3", at: "На прошлой неделе", outcome: "failed", note: "push отклонён Harbor" },
    ],
  },
  {
    id: "market-research",
    name: "Market Research",
    description: "Собрать конкурентов, сравнить подходы и подготовить короткий итог.",
    projectSlugs: [],
    lastRunAt: "сегодня",
    steps: [
      { id: "mr-1", agentId: "researcher", title: "Собрать конкурентов", skillId: "web-research" },
      { id: "mr-2", agentId: "analyzer", title: "Сравнить подходы", skillId: "data-summary" },
      { id: "mr-3", agentId: "hermes", title: "Подготовить итог", skillId: "prompt-optimizer" },
    ],
    runs: [{ id: "mr-r1", at: "Сегодня, 10:02", outcome: "done" }],
  },
  {
    id: "code-analysis",
    name: "Code Analysis",
    description: "Разобрать изменения, проверить риски и свести выводы.",
    projectSlugs: ["contact-center"],
    lastRunAt: "вчера",
    steps: [
      { id: "ca-1", agentId: "analyzer", title: "Разобрать изменения", skillId: "code-review" },
      { id: "ca-2", agentId: "reviewer", title: "Проверить риски", skillId: "code-review" },
      { id: "ca-3", agentId: "hermes", title: "Свести выводы" },
    ],
    runs: [
      { id: "ca-r1", at: "Вчера, 18:02", outcome: "done" },
      { id: "ca-r2", at: "На прошлой неделе", outcome: "stopped", note: "остановлено вручную" },
    ],
  },
  {
    id: "release-prep",
    name: "Release Prep",
    description: "Проверить миграции, собрать changelog и подготовить окно деплоя.",
    projectSlugs: ["contact-center"],
    steps: [
      { id: "rp-1", agentId: "analyzer", title: "Проверить миграции", skillId: "migration-check" },
      { id: "rp-2", agentId: "tester", title: "Прогнать regression tests", skillId: "test-runner" },
      { id: "rp-3", agentId: "hermes", title: "Собрать release notes", skillId: "release-notes" },
      { id: "rp-4", agentId: "reviewer", title: "Финальная проверка", skillId: "code-review" },
    ],
    runs: [],
  },
  {
    id: "doc-intake",
    name: "Document Intake",
    description: "Разобрать новый формат документа и решить, нужен ли отдельный парсер.",
    projectSlugs: ["invoice-parser", "ocr-registry"],
    lastRunAt: "на прошлой неделе",
    steps: [
      { id: "di-1", agentId: "analyzer", title: "Разобрать структуру", skillId: "pdf-parse" },
      { id: "di-2", agentId: "coder", title: "Проверить текущий парсер", skillId: "codex-handoff" },
      { id: "di-3", agentId: "hermes", title: "Дать рекомендацию" },
    ],
    runs: [{ id: "di-r1", at: "На прошлой неделе", outcome: "done" }],
  },
]

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

export const agentNameById = (id: string) => agents.find((agent) => agent.id === id)?.name ?? id

export const skillNameById = (id: string, list: Skill[] = skills) =>
  list.find((skill) => skill.id === id)?.name ?? id

export const projectNameBySlug = (slug?: string) =>
  slug ? projects.find((project) => project.slug === slug)?.name : undefined

/** "Все проекты" reads better than an empty cell. */
export function scopeLabel(projectSlugs: string[]): string {
  if (projectSlugs.length === 0) return "Все проекты"
  const names = projectSlugs.map((slug) => projectNameBySlug(slug) ?? slug)
  if (names.length <= 2) return names.join(", ")
  return `${names[0]}, ${names[1]} +${names.length - 2}`
}

/** Renders a workflow as "Tester → Coder → Tester". */
export const chainLabel = (steps: WorkflowStep[]) =>
  steps.map((step) => agentNameById(step.agentId)).join(" → ")

/** Unique agents in step order, for compact "Coder · Tester" labels. */
export function uniqueAgentNames(steps: WorkflowStep[]): string[] {
  const seen = new Set<string>()
  const names: string[] = []
  for (const step of steps) {
    const name = agentNameById(step.agentId)
    if (seen.has(name)) continue
    seen.add(name)
    names.push(name)
  }
  return names
}

export const stepsLabel = (count: number) => {
  const mod10 = count % 10
  const mod100 = count % 100
  if (mod10 === 1 && mod100 !== 11) return `${count} шаг`
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${count} шага`
  return `${count} шагов`
}

export const skillsCountLabel = (count: number) => {
  const mod10 = count % 10
  const mod100 = count % 100
  if (mod10 === 1 && mod100 !== 11) return `${count} навык`
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${count} навыка`
  return `${count} навыков`
}

export const agentsCountLabel = (count: number) => {
  const mod10 = count % 10
  const mod100 = count % 100
  if (mod10 === 1 && mod100 !== 11) return `${count} агент`
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${count} агента`
  return `${count} агентов`
}

export const workflowOutcomeLabel: Record<WorkflowRun["outcome"], string> = {
  done: "Выполнено",
  failed: "Не удалось",
  stopped: "Остановлено",
}

export function emptySkill(): Skill {
  return {
    id: `skill-${Date.now()}`,
    name: "",
    description: "",
    whenToUse: "",
    instructions: "",
    source: "user",
    enabled: true,
    agentIds: [],
    tools: [],
    projectSlugs: [],
    usage: [],
  }
}

export function emptyWorkflow(): Workflow {
  return {
    id: `wf-${Date.now()}`,
    name: "",
    description: "",
    steps: [],
    projectSlugs: [],
    runs: [],
  }
}

/** Skills usable by a given agent — powers the link from Agent Detail. */
export const skillsForAgent = (agentId: string, list: Skill[] = skills) =>
  list.filter((skill) => skill.agentIds.includes(agentId))
