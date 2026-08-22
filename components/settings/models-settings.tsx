"use client"

import { Check, CircleAlert } from "lucide-react"
import { ModelControls } from "@/components/models/model-controls"
import { useModels } from "@/components/models/models-store"
import { SettingsSection } from "@/components/settings/settings-primitives"
import { assignmentLabels, modelById, providerLimits, providers, usage } from "@/lib/models-data"

const assignmentIds = ["main-chat", "hermes", "analyzer", "researcher", "coder", "tester", "reviewer", "memory-summary", "kanban-plan"]

export function ModelsSettings() {
  const { getPreference, setPreference } = useModels()

  return (
    <SettingsSection id="models" title="Модели">
      <div className="flex flex-col gap-4 py-1">
        <div className="flex flex-col gap-2">
          <p className="text-[0.75rem] font-medium text-foreground">Провайдеры</p>
          {providers.map((provider) => (
            <div key={provider.id} className="flex min-h-14 flex-col justify-center gap-2 rounded-lg bg-elevated/50 px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
              <div className="min-w-0"><p className="text-[0.8125rem] text-foreground">{provider.name}</p><p className="mt-0.5 break-words text-[0.6875rem] leading-relaxed text-subtle">{provider.detail}</p></div>
              <span className={provider.state === "connected" ? "flex shrink-0 items-center gap-1.5 text-[0.6875rem] text-success" : "flex shrink-0 items-center gap-1.5 text-[0.6875rem] text-muted-foreground"}>
                {provider.state === "connected" ? <Check className="size-3.5" aria-hidden /> : <CircleAlert className="size-3.5" aria-hidden />}
                {provider.state === "connected" ? "Подключён" : "Не настроен"}
              </span>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-2 pt-1">
          <div><p className="text-[0.75rem] font-medium text-foreground">Назначения</p><p className="mt-0.5 text-[0.6875rem] leading-relaxed text-subtle">Авто учитывает задачу и режим выполнения. Явный выбор всегда имеет приоритет.</p></div>
          <div className="flex flex-col divide-y divide-border/60">
            {assignmentIds.map((id) => (
              <div key={id} className="grid min-w-0 gap-2 py-3.5 lg:grid-cols-[160px_minmax(0,1fr)] lg:items-end lg:gap-4">
                <p className="pb-2.5 text-[0.8125rem] leading-5 text-foreground lg:pb-2">{assignmentLabels[id]}</p>
                <ModelControls compact value={getPreference(id)} onChange={(value) => setPreference(id, value)} />
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-3 pt-1 sm:grid-cols-2">
          <div className="flex min-h-40 flex-col rounded-lg bg-elevated/50 px-4 py-3.5">
            <p className="text-[0.6875rem] font-medium text-muted-foreground">Использование · {usage.period}</p>
            <p className="mt-1 text-[1rem] font-medium text-foreground tabular-nums">{usage.total}</p>
            <dl className="mt-3 flex flex-col gap-2">{usage.models.map((item) => <div key={item.modelId} className="flex min-w-0 items-baseline justify-between gap-4"><dt className="min-w-0 truncate text-[0.75rem] text-muted-foreground" title={modelById(item.modelId)?.name}>{modelById(item.modelId)?.name}</dt><dd className="shrink-0 text-[0.75rem] text-foreground tabular-nums">{item.value}</dd></div>)}</dl>
          </div>
          <div className="flex min-h-40 flex-col rounded-lg bg-elevated/50 px-4 py-3.5">
            <p className="text-[0.6875rem] font-medium text-muted-foreground">Лимиты OpenAI / Codex</p>
            <dl className="mt-3 flex flex-col gap-2">{providerLimits.map((limit) => <div key={limit.label} className="flex items-baseline justify-between gap-4"><dt className="text-[0.75rem] text-muted-foreground">{limit.label}</dt><dd className="shrink-0 text-[0.75rem] text-foreground tabular-nums">{limit.availablePercent}% доступно</dd></div>)}</dl>
            <p className="mt-auto pt-3 text-[0.6875rem] leading-relaxed text-subtle">Показываем только данные, которые сообщает провайдер. Токены из процентов не вычисляются.</p>
          </div>
        </div>
      </div>
    </SettingsSection>
  )
}
