export type VaultFolder = "Inbox" | "Projects" | "Notes" | "Knowledge" | "Archive"

export type VaultFile = {
  id: string
  title: string
  filename: string
  folder: VaultFolder
  content: string
  updatedAt: string
  projectSlug?: string
  projectName?: string
}

export const vaultFolders: VaultFolder[] = ["Inbox", "Projects", "Notes", "Knowledge", "Archive"]

export const initialVaultFiles: VaultFile[] = [
  {
    id: "contact-center",
    title: "Contact Center",
    filename: "contact-center.md",
    folder: "Projects",
    updatedAt: "Сегодня, 12:42",
    projectSlug: "contact-center",
    projectName: "Contact Center",
    content: `# Contact Center

## Текущий фокус

Подготовить релиз 2.3 и проверить исправление auth refresh.

## Решения

- Использовать lock для refresh flow.
- Не менять auth provider до релиза.
- Хранить логи ошибок 30 дней.

## Следующие шаги

- [ ] Проверить regression tests
- [ ] Согласовать окно деплоя
- [ ] Подготовить release notes`,
  },
  {
    id: "ltv-hackathon",
    title: "LTV Hackathon",
    filename: "ltv-hackathon.md",
    folder: "Projects",
    updatedAt: "Сегодня, 11:40",
    projectSlug: "ltv-hackathon",
    projectName: "LTV Hackathon",
    content: `# LTV Hackathon

## Эксперимент exp_033

Прирост на валидации составил **4.2%**. Перед включением в ансамбль нужно проверить свежий срез.

## Зафиксировано

- SEQ даёт полезное diversity.
- exp_033 включать с пониженным весом.
- Декабрьская когорта пока нестабильна.`,
  },
  {
    id: "hermes-ui",
    title: "Hermes UI",
    filename: "hermes-ui.md",
    folder: "Notes",
    updatedAt: "Вчера, 19:40",
    projectSlug: "hermes",
    projectName: "Hermes",
    content: `# Hermes UI

Интерфейс должен ощущаться как спокойное рабочее пространство, а не как панель системного мониторинга.

## Паттерны

- Детали открываются в правом drawer.
- На мобильном drawer становится полноэкранным.
- Основные сущности связаны через проекты.

> Простота важнее плотности функций.`,
  },
  {
    id: "ideas",
    title: "Идеи",
    filename: "ideas.md",
    folder: "Notes",
    updatedAt: "На этой неделе",
    content: `# Идеи

- Еженедельный обзор незавершённых решений.
- Короткая заметка прямо из командной строки поиска.
- Связи между заметками и активными задачами.`,
  },
  {
    id: "docker-harbor",
    title: "Docker и Harbor",
    filename: "docker-harbor.md",
    folder: "Knowledge",
    updatedAt: "12 авг",
    content: `# Docker и Harbor

## Полезные команды

\`docker login registry.example.com\`

Перед публикацией образа проверять тег и target registry.

## Замечания

- Не переиспользовать mutable-теги в production.
- Хранить инструкции по rollback рядом с релизом.`,
  },
  {
    id: "fastapi-notes",
    title: "FastAPI — заметки",
    filename: "fastapi-notes.md",
    folder: "Knowledge",
    updatedAt: "8 авг",
    content: `# FastAPI — заметки

## Dependency injection

Зависимости удобно использовать для auth context и подключения к сервисам.

## Проверки

- Валидировать входные данные через схемы.
- Не возвращать внутренние исключения клиенту.
- Добавлять request id в логи.`,
  },
  {
    id: "inbox-release",
    title: "Перед релизом",
    filename: "before-release.md",
    folder: "Inbox",
    updatedAt: "Сегодня, 09:18",
    content: `# Перед релизом

Разобрать заметки после созвона и перенести решения в документы проектов.`,
  },
]

export function vaultFilesLabel(count: number) {
  if (count % 10 === 1 && count % 100 !== 11) return `${count} файл`
  if ([2, 3, 4].includes(count % 10) && ![12, 13, 14].includes(count % 100)) return `${count} файла`
  return `${count} файлов`
}
