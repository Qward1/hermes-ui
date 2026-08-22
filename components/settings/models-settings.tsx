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
      <div className="flex flex-col gap-3 py-1">
        <div className="flex flex-col gap-2">
          <p className="text-[0.75rem] font-medium text-foreground">Провайдеры</p>
          {providers.map((provider) => (
            <div key={provider.id} className="flex items-start justify-between gap-4 rounded-lg bg-elevated/50 px-3 py-2.5">
              <div className="min-w-0"><p className="text-[0.8125rem] text-foreground">{provider.name}</p><p className="mt-0.5 text-[0.6875rem] text-subtle">{provider.detail}</p></div>
              <span className={provider.state === "connected" ? "flex shrink-0 items-center gap-1.5 text-[0.6875rem] text-success" : "flex shrink-0 items-center gap-1.5 text-[0.6875rem] text-muted-foreground"}>
                {provider.state === "connected" ? <Check className="size-3.5" aria-hidden /> : <CircleAlert className="size-3.5" aria-hidden />}
                {provider.state === "connected" ? "Подключён" : "Не настроен"}
              </span>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-2 pt-2">
          <div><p className="text-[0.75rem] font-medium text-foreground">Назначения</p><p className="mt-0.5 text-[0.6875rem] leading-relaxed text-subtle">Авто учитывает задачу и режим выполнения. Явный выбор всегда имеет приоритет.</p></div>
          <div className="flex flex-col divide-y divide-border/60">
            {assignmentIds.map((id) => (
              <div key={id} className="grid min-w-0 gap-2 py-3 lg:grid-cols-[150px_minmax(0,1fr)] lg:items-end">
                <p className="pb-0.5 text-[0.8125rem] text-foreground">{assignmentLabels[id]}</p>
                <ModelControls compact value={getPreference(id)} onChange={(value) => setPreference(id, value)} />
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-3 pt-2 sm:grid-cols-2">
          <div className="rounded-lg bg-elevated/50 p-3">
            <p className="text-[0.6875rem] text-subtle">Использование · {usage.period}</p>
            <p className="mt-1 text-[1rem] font-medium text-foreground tabular-nums">{usage.total}</p>
            <dl className="mt-3 flex flex-col gap-1.5">{usage.models.map((item) => <div key={item.modelId} className="flex items-baseline justify-between gap-3"><dt className="truncate text-[0.75rem] text-muted-foreground">{modelById(item.modelId)?.name}</dt><dd className="shrink-0 text-[0.75rem] text-foreground tabular-nums">{item.value}</dd></div>)}</dl>
          </div>
          <div className="rounded-lg bg-elevated/50 p-3">
            <p className="text-[0.6875rem] text-subtle">Лимиты OpenAI / Codex</p>
            <dl className="mt-3 flex flex-col gap-2">{providerLimits.map((limit) => <div key={limit.label} className="flex items-baseline justify-between gap-3"><dt className="text-[0.75rem] text-muted-foreground">{limit.label}</dt><dd className="text-[0.75rem] text-foreground tabular-nums">{limit.availablePercent}% доступно</dd></div>)}</dl>
            <p className="mt-3 text-[0.6875rem] leading-relaxed text-subtle">Показываем только данные, которые сообщает провайдер. Токены из процентов не вычисляются.</p>
          </div>
        </div>
      </div>
    </SettingsSection>
  )
}
