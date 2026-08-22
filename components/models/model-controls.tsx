"use client"

import { models, effortLabels, modelById, providers, type EffortId, type ModelId, type ModelPreference, type ProviderId } from "@/lib/models-data"
import { cn } from "@/lib/utils"

const selectClass = "h-9 w-full min-w-0 truncate rounded-lg border border-input bg-surface pl-3 pr-8 text-[0.8125rem] text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/60 disabled:cursor-not-allowed disabled:opacity-50"

export function ModelControls({ value, onChange, compact = false, stacked = false, showProvider = true }: { value: ModelPreference; onChange: (value: ModelPreference) => void; compact?: boolean; stacked?: boolean; showProvider?: boolean }) {
  const selectedModel = modelById(value.modelId)
  const providerModels = value.providerId === "auto" ? models : models.filter((model) => model.providerId === value.providerId)
  const setProvider = (providerId: ProviderId) => onChange(providerId === "auto" ? { providerId: "auto", modelId: "auto", effort: "auto" } : { providerId, modelId: "auto", effort: "auto" })
  const setModel = (modelId: ModelId) => {
    const model = modelById(modelId)
    onChange(model ? { providerId: model.providerId, modelId, effort: "auto" } : { providerId: "auto", modelId: "auto", effort: "auto" })
  }

  return (
    <div className={cn("grid min-w-0 gap-2", stacked ? "grid-cols-1" : compact ? "grid-cols-1 sm:grid-cols-[minmax(110px,0.8fr)_minmax(150px,1.25fr)_minmax(110px,0.8fr)]" : "grid-cols-1 sm:grid-cols-3")}>
      {showProvider ? (
        <label className="flex min-w-0 flex-col gap-1">
          <span className="text-[0.6875rem] text-subtle">Провайдер</span>
          <select aria-label="Провайдер" className={selectClass} value={value.providerId} onChange={(event) => setProvider(event.target.value as ProviderId)}>
            <option value="auto">Авто</option>
            {providers.map((provider) => <option key={provider.id} value={provider.id} disabled={provider.state !== "connected"}>{provider.name}{provider.state !== "connected" ? " — не настроен" : ""}</option>)}
          </select>
        </label>
      ) : null}
      <label className="flex min-w-0 flex-col gap-1">
        <span className="text-[0.6875rem] text-subtle">Модель</span>
        <select aria-label="Модель" className={selectClass} value={value.modelId} onChange={(event) => setModel(event.target.value as ModelId)}>
          <option value="auto">Авто</option>
          {providerModels.map((model) => <option key={model.id} value={model.id} disabled={providers.find((provider) => provider.id === model.providerId)?.state !== "connected"}>{model.name}</option>)}
        </select>
      </label>
      <label className="flex min-w-0 flex-col gap-1">
        <span className="text-[0.6875rem] text-subtle">Усилие</span>
        <select aria-label="Усилие" className={selectClass} value={value.effort} disabled={!selectedModel} onChange={(event) => onChange({ ...value, effort: event.target.value as EffortId })}>
          <option value="auto">Авто</option>
          {selectedModel?.efforts.map((effort) => <option key={effort} value={effort}>{effortLabels[effort]}</option>)}
        </select>
      </label>
    </div>
  )
}
