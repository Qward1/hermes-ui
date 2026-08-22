export type CodexJobStatus = "queued" | "running" | "completed" | "failed" | "stopped"

export type CodexActivity = {
  id: string
  at: string
  title: string
  detail?: string
  state: "done" | "current" | "error"
}

export type CodexDiffLine = {
  oldNumber?: number
  newNumber?: number
  type: "context" | "add" | "remove"
  content: string
}

export type CodexChangedFile = {
  path: string
  kind: "M" | "A" | "D"
  additions: number
  deletions: number
  summary: string
  diff: CodexDiffLine[]
}

export type CodexCheck = {
  label: string
  result: string
  passed: boolean
}

export type CodexLog = {
  time: string
  level: "INFO" | "WARN" | "ERROR"
  message: string
}

export type CodexJob = {
  id: string
  title: string
  objective: string
  expected: string[]
  projectId: string
  projectName: string
  taskId?: string
  taskTitle?: string
  conversationId?: string
  conversationTitle?: string
  repository: string
  branch?: string
  status: CodexJobStatus
  startedAt?: string
  endedAt?: string
  duration?: string
  latest?: string
  activity: CodexActivity[]
  changedFiles: CodexChangedFile[]
  changeSummary: string[]
  verification: CodexCheck[]
  result?: string
  risks?: string
  failure?: string
  logs: CodexLog[]
}

const authDiff: CodexChangedFile[] = [
  {
    path: "src/auth/auth_gateway.py",
    kind: "M",
    additions: 34,
    deletions: 12,
    summary: "Добавлена блокировка для конкурентного refresh flow",
    diff: [
      { oldNumber: 18, newNumber: 18, type: "context", content: "class AuthGateway:" },
      { oldNumber: 19, type: "remove", content: "    def __init__(self, provider):" },
      { newNumber: 19, type: "add", content: "    def __init__(self, provider, refresh_lock):" },
      { oldNumber: 20, newNumber: 20, type: "context", content: "        self.provider = provider" },
      { newNumber: 21, type: "add", content: "        self.refresh_lock = refresh_lock" },
      { oldNumber: 42, newNumber: 43, type: "context", content: "    async def refresh(self, token):" },
      { oldNumber: 43, type: "remove", content: "        result = await self.provider.refresh(token)" },
      { newNumber: 44, type: "add", content: "        async with self.refresh_lock.for_token(token):" },
      { newNumber: 45, type: "add", content: "            result = await self.provider.refresh(token)" },
      { newNumber: 46, type: "add", content: "            await self.token_state.commit(result)" },
      { oldNumber: 44, newNumber: 47, type: "context", content: "        return result" },
    ],
  },
  {
    path: "tests/test_auth_refresh.py",
    kind: "A",
    additions: 81,
    deletions: 0,
    summary: "Добавлены regression tests для параллельных запросов",
    diff: [
      { newNumber: 1, type: "add", content: "import asyncio" },
      { newNumber: 2, type: "add", content: "import pytest" },
      { newNumber: 4, type: "add", content: "@pytest.mark.asyncio" },
      { newNumber: 5, type: "add", content: "async def test_parallel_refresh_uses_single_request(gateway):" },
      { newNumber: 6, type: "add", content: "    results = await asyncio.gather(*[" },
      { newNumber: 7, type: "add", content: "        gateway.refresh(\"expired-token\") for _ in range(2)" },
      { newNumber: 8, type: "add", content: "    ])" },
      { newNumber: 9, type: "add", content: "    assert results[0] == results[1]" },
    ],
  },
  {
    path: "src/auth/auth_service.py",
    kind: "M",
    additions: 10,
    deletions: 4,
    summary: "Обновлена обработка состояния токена",
    diff: [
      { oldNumber: 61, newNumber: 61, type: "context", content: "async def update_token_state(result):" },
      { oldNumber: 62, type: "remove", content: "    state.token = result.token" },
      { newNumber: 62, type: "add", content: "    if result.version > state.version:" },
      { newNumber: 63, type: "add", content: "        state.token = result.token" },
      { newNumber: 64, type: "add", content: "        state.version = result.version" },
    ],
  },
  {
    path: "README.md",
    kind: "M",
    additions: 5,
    deletions: 1,
    summary: "Уточнена локальная проверка auth-модуля",
    diff: [
      { oldNumber: 74, newNumber: 74, type: "context", content: "## Auth development" },
      { oldNumber: 75, type: "remove", content: "Run the auth tests before release." },
      { newNumber: 75, type: "add", content: "Run `pytest tests/test_auth_refresh.py` before release." },
    ],
  },
]

const authActivity: CodexActivity[] = [
  { id: "a-5", at: "12:42", title: "Запустил regression tests", state: "current" },
  { id: "a-4", at: "12:39", title: "Изменил refresh flow", detail: "src/auth/auth_gateway.py", state: "done" },
  { id: "a-3", at: "12:35", title: "Воспроизвёл race condition", state: "done" },
  { id: "a-2", at: "12:33", title: "Проверил существующие auth-тесты", state: "done" },
  { id: "a-1", at: "12:31", title: "Изучил auth module", state: "done" },
]

const authLogs: CodexLog[] = [
  { time: "12:31:04", level: "INFO", message: "Inspecting auth module" },
  { time: "12:35:18", level: "INFO", message: "Reproduced parallel refresh race" },
  { time: "12:39:42", level: "INFO", message: "Updated refresh flow and token state" },
  { time: "12:41:02", level: "INFO", message: "Running regression tests" },
  { time: "12:41:12", level: "INFO", message: "16 tests passed" },
  { time: "12:41:14", level: "WARN", message: "2 tests still running" },
]

export const codexJobs: CodexJob[] = [
  {
    id: "job-001",
    title: "Исправление auth refresh",
    objective: "Исправить race condition при параллельном refresh токена и добавить regression tests.",
    expected: ["устранить 401 при конкурентных refresh", "добавить regression tests", "не менять auth provider"],
    projectId: "contact-center",
    projectName: "Contact Center",
    taskId: "t-01",
    taskTitle: "Исправить auth gateway",
    conversationId: "conv-auth",
    conversationTitle: "Auth gateway и релиз 2.3",
    repository: "contact-center",
    branch: "fix/auth-refresh",
    status: "running",
    startedAt: "12:30",
    duration: "12 мин",
    latest: "Запустил regression tests",
    activity: authActivity,
    changedFiles: authDiff,
    changeSummary: ["добавил блокировку параллельного refresh", "устранил повторное обновление token state", "добавил 4 regression tests", "обновил обработку ошибки refresh"],
    verification: [
      { label: "Regression tests", result: "16/18", passed: true },
      { label: "Type check", result: "Без ошибок", passed: true },
      { label: "git diff --check", result: "Пройден", passed: true },
    ],
    logs: authLogs,
  },
  {
    id: "job-002",
    title: "Проверить migration scripts",
    objective: "Проверить идемпотентность миграций перед релизом 2.3.",
    expected: ["найти блокирующие операции", "проверить повторный запуск"],
    projectId: "contact-center",
    projectName: "Contact Center",
    taskId: "t-04",
    taskTitle: "Проверить migration scripts",
    repository: "contact-center",
    branch: "release/2.3",
    status: "queued",
    latest: "Ожидает завершения текущей задачи",
    activity: [], changedFiles: [], changeSummary: [], verification: [], logs: [],
  },
  {
    id: "job-003",
    title: "exp_033 — анализ эксперимента",
    objective: "Разобрать результаты exp_033 и обновить скрипт сравнения когорт.",
    expected: ["проверить метрики", "зафиксировать изменения расчёта"],
    projectId: "ltv-hackathon", projectName: "LTV Hackathon", repository: "ltv-forecast", branch: "analysis/exp-033",
    status: "completed", startedAt: "11:24", endedAt: "11:42", duration: "18 мин", latest: "Все проверки завершены",
    activity: [
      { id: "e3", at: "11:42", title: "Подготовил итоговый результат", state: "done" },
      { id: "e2", at: "11:36", title: "Обновил расчёт когорт", detail: "analysis/cohorts.py", state: "done" },
      { id: "e1", at: "11:24", title: "Загрузил результаты exp_033", state: "done" },
    ],
    changedFiles: [{ path: "analysis/cohorts.py", kind: "M", additions: 22, deletions: 7, summary: "Уточнён расчёт недельных когорт", diff: [{ oldNumber: 48, newNumber: 48, type: "context", content: "def weekly_cohorts(events):" }, { oldNumber: 49, type: "remove", content: "    return events.groupby(\"week\").mean()" }, { newNumber: 49, type: "add", content: "    return events.groupby(\"week\", observed=True).mean()" }] }],
    changeSummary: ["уточнил расчёт недельных когорт", "добавил проверку неполных периодов"],
    verification: [{ label: "Analysis tests", result: "12/12", passed: true }, { label: "Type check", result: "Без ошибок", passed: true }],
    result: "Анализ завершён. Расчёт когорт обновлён, результаты exp_033 подтверждены.", risks: "Перед включением в ансамбль стоит сверить метрики на свежем срезе.",
    logs: [{ time: "11:24:08", level: "INFO", message: "Loading exp_033 artifacts" }, { time: "11:41:52", level: "INFO", message: "12 analysis tests passed" }],
  },
  {
    id: "job-004", title: "OCR preprocessing fix", objective: "Исправить нормализацию входных изображений перед OCR.", expected: ["сохранить EXIF rotation", "проверить grayscale images"],
    projectId: "ocr-registry", projectName: "OCR Registry", repository: "ocr-registry", branch: "fix/preprocessing", status: "failed", startedAt: "Вчера, 16:10", endedAt: "Вчера, 16:23", duration: "13 мин", latest: "Integration tests не прошли",
    activity: [{ id: "o2", at: "16:23", title: "Integration tests не прошли", detail: "2 проверки требуют внимания", state: "error" }, { id: "o1", at: "16:14", title: "Обновил preprocessing pipeline", state: "done" }],
    changedFiles: [{ path: "src/preprocess/image.py", kind: "M", additions: 17, deletions: 8, summary: "Изменена нормализация изображений", diff: [{ oldNumber: 22, type: "remove", content: "image = image.convert(\"RGB\")" }, { newNumber: 22, type: "add", content: "image = normalize_orientation(image).convert(\"RGB\")" }] }],
    changeSummary: ["добавил нормализацию orientation", "сохранил grayscale fallback"], verification: [{ label: "Unit tests", result: "24/24", passed: true }, { label: "Integration tests", result: "2 не прошли", passed: false }],
    failure: "Integration tests не прошли. Два fixture требуют проверки после изменения orientation.", logs: [{ time: "16:23:01", level: "ERROR", message: "2 integration tests failed" }],
  },
  {
    id: "job-005", title: "Auth debug attempt", objective: "Проверить альтернативную обработку ошибок auth provider.", expected: ["локализовать источник 401"],
    projectId: "contact-center", projectName: "Contact Center", taskId: "t-01", taskTitle: "Исправить auth gateway", repository: "contact-center", branch: "debug/auth-provider", status: "stopped", startedAt: "Вчера, 10:04", endedAt: "Вчера, 10:11", duration: "7 мин", latest: "Остановлено пользователем",
    activity: [{ id: "s2", at: "10:11", title: "Остановлено пользователем", state: "current" }, { id: "s1", at: "10:04", title: "Начал проверку auth provider", state: "done" }],
    changedFiles: [], changeSummary: [], verification: [], result: "Остановлено пользователем. Изменения сохранены локально.", logs: [{ time: "10:11:02", level: "WARN", message: "Job stopped by user" }],
  },
]

export const codexStatusLabel: Record<CodexJobStatus, string> = {
  queued: "В очереди", running: "Выполняется", completed: "Завершено", failed: "Ошибка", stopped: "Остановлено",
}

export function getCodexJob(id: string) {
  return codexJobs.find((job) => job.id === id)
}
