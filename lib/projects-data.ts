import type { ActiveWorkItem, Priority } from "@/lib/mock-data"

export type ProjectStatus = "active" | "paused"

export const projectStatusLabel: Record<ProjectStatus, string> = {
  active: "Активный",
  paused: "На паузе",
}

export type ProjectAgentHint = {
  agent: "Codex" | "Hermes"
  /** Short present-tense phrase, e.g. "сейчас работает". */
  note: string
}

export type ProjectSummary = {
  slug: string
  name: string
  description: string
  status: ProjectStatus
  /** One-line answer to "what is happening now". */
  focus: string
  openTasks: number
  attention?: number
  overdue?: number
  lastActivity: string
  agent?: ProjectAgentHint
}

export type AttentionRow = {
  id: string
  title: string
  detail: string
  overdue?: boolean
}

export type NextAction = {
  id: string
  title: string
  when: string
  priority?: Priority
}

export type ProjectEvent = {
  id: string
  at: string
  title: string
}

export type Decision = {
  id: string
  title: string
  when: string
}

export type ProjectDetail = ProjectSummary & {
  /** Conceptually the future project snapshot from the Context Hub. */
  focusSummary: string
  focusDirections: string[]
  attentionRows: AttentionRow[]
  nextActions: NextAction[]
  activity: ProjectEvent[]
  decisions: Decision[]
  activeWork: ActiveWorkItem[]
  repo?: string
  owner: string
  agents: string
}

export const projects: ProjectDetail[] = [
  {
    slug: "contact-center",
    name: "Contact Center",
    description: "Система поддержки и AI-ассистент",
    status: "active",
    focus: "Релиз 2.3 и исправление auth refresh",
    openTasks: 7,
    lastActivity: "12 мин назад",
    agent: { agent: "Codex", note: "сейчас работает" },
    focusSummary: "Подготовить Contact Center к релизу 2.3.",
    focusDirections: [
      "исправить race в auth refresh",
      "проверить миграции",
      "завершить regression tests",
    ],
    attentionRows: [
      {
        id: "cc-att-1",
        title: "Auth gateway готов к вашей проверке",
        detail: "Codex завершил исправление",
      },
      {
        id: "cc-att-2",
        title: "Regression tests",
        detail: "2 проверки ещё не завершены",
      },
    ],
    nextActions: [
      { id: "cc-na-1", title: "Проверить исправление auth gateway", when: "Сегодня", priority: "high" },
      { id: "cc-na-2", title: "Проверить migration scripts", when: "Сегодня" },
      { id: "cc-na-3", title: "Подготовить release notes", when: "Завтра" },
      { id: "cc-na-4", title: "Согласовать окно деплоя с поддержкой", when: "Завтра", priority: "medium" },
    ],
    activity: [
      { id: "cc-ev-1", at: "12:42", title: "Codex завершил изменение auth_gateway.py" },
      { id: "cc-ev-2", at: "11:58", title: "Запущены regression tests" },
      { id: "cc-ev-3", at: "11:18", title: "Сохранено решение по refresh strategy" },
      { id: "cc-ev-4", at: "10:40", title: "Обновлена задача релиза" },
    ],
    decisions: [
      { id: "cc-dec-1", title: "Использовать lock для refresh flow", when: "Сегодня" },
      { id: "cc-dec-2", title: "Не менять auth provider до релиза", when: "Вчера" },
      { id: "cc-dec-3", title: "Логи ошибок хранить 30 дней", when: "На прошлой неделе" },
    ],
    activeWork: [
      {
        id: "cc-work-1",
        agent: "Codex",
        title: "Исправление auth refresh",
        status: "Выполняет",
        elapsed: "12 мин",
        lastStep: "Запустил regression tests",
        state: "running",
      },
    ],
    repo: "contact-center",
    owner: "Артём Ковалёв",
    agents: "Codex, Hermes",
  },
  {
    slug: "ltv-hackathon",
    name: "LTV Hackathon",
    description: "Прогнозирование LTV / GMV",
    status: "active",
    focus: "exp_033 и анализ ансамбля",
    openTasks: 5,
    attention: 1,
    lastActivity: "34 мин назад",
    agent: { agent: "Hermes", note: "анализирует" },
    focusSummary: "Собрать ансамбль моделей и подтвердить прирост на валидации.",
    focusDirections: [
      "разобрать результаты exp_033",
      "сравнить когорты по неделям",
      "зафиксировать финальный набор признаков",
    ],
    attentionRows: [
      {
        id: "ltv-att-1",
        title: "exp_033 завершился с приростом 4.2%",
        detail: "Нужно решение: включать в ансамбль или нет",
      },
    ],
    nextActions: [
      { id: "ltv-na-1", title: "Проверить метрики exp_033", when: "Сегодня", priority: "high" },
      { id: "ltv-na-2", title: "Обновить таблицу экспериментов", when: "Сегодня" },
      { id: "ltv-na-3", title: "Согласовать метрики с командой роста", when: "Завтра" },
    ],
    activity: [
      { id: "ltv-ev-1", at: "12:10", title: "exp_033 завершён" },
      { id: "ltv-ev-2", at: "11:34", title: "Hermes собрал сравнение когорт" },
      { id: "ltv-ev-3", at: "10:02", title: "Загружен новый срез транзакций" },
    ],
    decisions: [
      { id: "ltv-dec-1", title: "Оценивать качество по weighted MAPE", when: "Сегодня" },
      { id: "ltv-dec-2", title: "Не использовать данные до 2023 года", when: "Вчера" },
    ],
    activeWork: [
      {
        id: "ltv-work-1",
        agent: "Hermes",
        title: "Анализирует результаты LTV эксперимента",
        status: "Анализирует",
        elapsed: "4 мин",
        lastStep: "Сравнивает когорты по неделям",
        state: "thinking",
      },
    ],
    repo: "ltv-forecast",
    owner: "Артём Ковалёв",
    agents: "Hermes",
  },
  {
    slug: "ocr-registry",
    name: "OCR Registry",
    description: "Оцифровка архива и поиск",
    status: "active",
    focus: "Проверка качества OCR",
    openTasks: 4,
    overdue: 1,
    lastActivity: "2 часа назад",
    focusSummary: "Довести качество распознавания до приемлемого уровня на архивных сканах.",
    focusDirections: [
      "провалидировать 42 документа вручную",
      "настроить порог уверенности",
      "описать правила повторной обработки",
    ],
    attentionRows: [
      {
        id: "ocr-att-1",
        title: "Проверка качества просрочена",
        detail: "42 документа ждут ручной валидации",
        overdue: true,
      },
    ],
    nextActions: [
      { id: "ocr-na-1", title: "Провалидировать очередь документов", when: "Просрочено", priority: "high" },
      { id: "ocr-na-2", title: "Настроить порог уверенности", when: "Сегодня" },
      { id: "ocr-na-3", title: "Проверить индекс поиска", when: "На этой неделе" },
    ],
    activity: [
      { id: "ocr-ev-1", at: "10:05", title: "Завершена пакетная обработка 1 200 страниц" },
      { id: "ocr-ev-2", at: "09:12", title: "Обновлён словарь сокращений" },
    ],
    decisions: [{ id: "ocr-dec-1", title: "Хранить оригиналы сканов без сжатия", when: "На прошлой неделе" }],
    activeWork: [],
    repo: "ocr-registry",
    owner: "Артём Ковалёв",
    agents: "Codex",
  },
  {
    slug: "hermes",
    name: "Hermes",
    description: "Персональная AI-система",
    status: "active",
    focus: "Web UI Stage 2",
    openTasks: 6,
    lastActivity: "5 мин назад",
    focusSummary: "Собрать интерфейс, в котором видно состояние всех проектов и работу агентов.",
    focusDirections: ["страница проектов", "детальная страница проекта", "схема памяти"],
    attentionRows: [
      {
        id: "her-att-1",
        title: "Схема памяти не описана",
        detail: "Блокирует переход к странице «Память»",
      },
    ],
    nextActions: [
      { id: "her-na-1", title: "Описать схему памяти", when: "Сегодня", priority: "medium" },
      { id: "her-na-2", title: "Проверить страницу проектов на мобильном", when: "Сегодня" },
      { id: "her-na-3", title: "Спланировать Stage 3", when: "На этой неделе" },
    ],
    activity: [
      { id: "her-ev-1", at: "12:55", title: "Обновлён дизайн страницы «Сегодня»" },
      { id: "her-ev-2", at: "09:31", title: "Утренний дайджест собран" },
    ],
    decisions: [
      { id: "her-dec-1", title: "Не показывать проценты прогресса агентов", when: "Сегодня" },
      { id: "her-dec-2", title: "Тёмная тема — основная", when: "Вчера" },
    ],
    activeWork: [],
    repo: "hermes-web",
    owner: "Артём Ковалёв",
    agents: "Hermes, Codex",
  },
  {
    slug: "support-insights",
    name: "Support Insights",
    description: "Аналитика обращений и тем поддержки",
    status: "active",
    focus: "Кластеризация тем за квартал",
    openTasks: 3,
    lastActivity: "Вчера",
    focusSummary: "Понять, какие темы обращений растут быстрее всего, и связать их с релизами.",
    focusDirections: ["собрать кластеры за квартал", "сверить с очередью Contact Center"],
    attentionRows: [],
    nextActions: [
      { id: "si-na-1", title: "Проверить кластеры за квартал", when: "На этой неделе" },
      { id: "si-na-2", title: "Отдать выводы в Contact Center", when: "На этой неделе" },
    ],
    activity: [{ id: "si-ev-1", at: "Вчера, 17:20", title: "Обновлён отчёт по темам обращений" }],
    decisions: [{ id: "si-dec-1", title: "Считать темы по неделям, не по дням", when: "Вчера" }],
    activeWork: [],
    repo: "support-insights",
    owner: "Артём Ковалёв",
    agents: "Hermes",
  },
  {
    slug: "invoice-parser",
    name: "Invoice Parser",
    description: "Разбор счетов и сверка с бухгалтерией",
    status: "active",
    focus: "Сверка с выгрузкой за июль",
    openTasks: 2,
    lastActivity: "3 дня назад",
    focusSummary: "Довести сверку счетов до уровня, когда расхождения проверяются вручную только точечно.",
    focusDirections: ["закрыть расхождения по июлю", "добавить проверку НДС"],
    attentionRows: [],
    nextActions: [
      { id: "ip-na-1", title: "Закрыть расхождения по июлю", when: "На этой неделе" },
      { id: "ip-na-2", title: "Добавить проверку НДС", when: "Позже" },
    ],
    activity: [{ id: "ip-ev-1", at: "3 дня назад", title: "Обработана выгрузка за июль" }],
    decisions: [],
    activeWork: [],
    repo: "invoice-parser",
    owner: "Артём Ковалёв",
    agents: "Codex",
  },
  {
    slug: "smart-calendar",
    name: "Smart Calendar",
    description: "Планирование дня и защита фокус-времени",
    status: "paused",
    focus: "Нет активных задач",
    openTasks: 0,
    lastActivity: "2 недели назад",
    focusSummary: "Проект на паузе до завершения релиза Contact Center.",
    focusDirections: [],
    attentionRows: [],
    nextActions: [],
    activity: [{ id: "sc-ev-1", at: "2 недели назад", title: "Проект поставлен на паузу" }],
    decisions: [{ id: "sc-dec-1", title: "Вернуться после релиза 2.3", when: "2 недели назад" }],
    activeWork: [],
    owner: "Артём Ковалёв",
    agents: "—",
  },
]

export function getProject(slug: string): ProjectDetail | undefined {
  return projects.find((project) => project.slug === slug)
}

export const projectCounts = {
  active: projects.filter((project) => project.status === "active").length,
  paused: projects.filter((project) => project.status === "paused").length,
}

export const projectTabs = [
  { id: "overview", label: "Обзор" },
  { id: "tasks", label: "Задачи" },
  { id: "activity", label: "Активность" },
  { id: "memory", label: "Память" },
  { id: "files", label: "Файлы" },
] as const
