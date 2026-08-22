import { projects } from "@/lib/projects-data"
import { tasks } from "@/lib/tasks-data"

export type ConversationActor = "me" | "hermes" | "codex"
export type MessageSource = { id: string; label: string; detail: string; kind: "file" | "decision" | "task" }
export type Message = { id: string; actor: ConversationActor; text: string; at: string; sources?: MessageSource[] }
export type Conversation = {
  id: string
  title: string
  preview: string
  updatedAt: string
  unread?: number
  projectSlug: string
  taskIds: string[]
  codex?: { status: string; elapsed: string; lastStep: string }
  messages: Message[]
}

const byProject = (slug: string) => projects.find((project) => project.slug === slug)!
const task = (id: string) => tasks.find((item) => item.id === id)!

export const conversations: Conversation[] = [
  {
    id: "auth-release",
    title: "Auth gateway и релиз 2.3",
    preview: "Проверил race condition и подготовил изменение для review.",
    updatedAt: "12:48",
    unread: 2,
    projectSlug: "contact-center",
    taskIds: ["t-01", "t-02", "t-03"],
    codex: { status: "Выполняет", elapsed: "12 мин", lastStep: "Запустил regression tests" },
    messages: [
      { id: "m1", actor: "me", text: "Проверь auth refresh перед релизом. Особенно race при двух параллельных запросах.", at: "12:22" },
      {
        id: "m2",
        actor: "hermes",
        text: "Нашёл связанное решение: для refresh flow уже выбрали lock и договорились не менять auth provider до релиза. Передал контекст Codex.",
        at: "12:24",
        sources: [
          { id: "s1", label: "Lock для refresh flow", detail: "Решение · сегодня", kind: "decision" },
          { id: "s2", label: "Исправить auth gateway", detail: "Задача · в работе", kind: "task" },
        ],
      },
      { id: "m3", actor: "codex", text: "Воспроизвёл race и добавил синхронизацию обновления токена. Сейчас прогоняю regression tests; два сценария ещё выполняются.", at: "12:42" },
      { id: "m4", actor: "hermes", text: "Изменение готово к проверке. Я оставил задачу открытой до вашего review и связал результаты тестов с релизом 2.3.", at: "12:48" },
    ],
  },
  {
    id: "ltv-exp-033",
    title: "Разбор exp_033",
    preview: "Прирост 4.2% устойчив в трёх из четырёх когорт.",
    updatedAt: "11:36",
    projectSlug: "ltv-hackathon",
    taskIds: ["t-06", "t-07"],
    messages: [
      { id: "m1", actor: "me", text: "Сравни exp_033 с текущим ансамблем и дай короткую рекомендацию.", at: "11:12" },
      { id: "m2", actor: "hermes", text: "Прирост 4.2% устойчив в трёх из четырёх когорт. Рекомендую включить модель с пониженным весом и отдельно проверить декабрьскую когорту.", at: "11:36", sources: [{ id: "s1", label: "Метрики exp_033", detail: "Файл · experiment report", kind: "file" }] },
    ],
  },
  {
    id: "hermes-stage-4",
    title: "Stage 4: чаты",
    preview: "Собрал структуру экрана и список связанных задач.",
    updatedAt: "Вчера",
    projectSlug: "hermes",
    taskIds: ["t-12", "t-13", "t-14"],
    messages: [
      { id: "m1", actor: "me", text: "Нужен рабочий экран чатов: список, разговор и контекст проекта без ощущения отдельного мессенджера.", at: "Вчера, 17:10" },
      { id: "m2", actor: "hermes", text: "Предлагаю три области на широком экране и контекст в sheet на мобильном. Чат останется частью рабочего пространства Hermes.", at: "Вчера, 17:18" },
    ],
  },
  {
    id: "ocr-quality",
    title: "Качество OCR на архиве",
    preview: "42 документа требуют ручной валидации.",
    updatedAt: "Пн",
    projectSlug: "ocr-registry",
    taskIds: ["t-09", "t-10", "t-11"],
    messages: [
      { id: "m1", actor: "hermes", text: "Пакетная обработка завершена. 42 документа ниже порога уверенности и требуют ручной валидации.", at: "Пн, 10:05" },
    ],
  },
]

export function getConversation(id: string) {
  return conversations.find((conversation) => conversation.id === id)
}

export function getConversationContext(conversation: Conversation) {
  return {
    project: byProject(conversation.projectSlug),
    tasks: conversation.taskIds.map(task),
  }
}
