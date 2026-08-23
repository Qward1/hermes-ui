"use client"

import { useMemo } from "react"

import { SelectField, type SelectOption, type SelectOptionGroup } from "@/components/ui/select"
import { models, effortLabels, modelById, providers, type EffortId, type ModelId, type ModelPreference, type ProviderId } from "@/lib/models-data"
import { cn } from "@/lib/utils"

const isConnected = (providerId: ProviderId) => providers.find((provider) => provider.id === providerId)?.state === "connected"

export function ModelControls({ value, onChange, compact = false, stacked = false, showProvider = true }: { value: ModelPreference; onChange: (value: ModelPreference) => void; compact?: boolean; stacked?: boolean; showProvider?: boolean }) {
  const selectedModel = modelById(value.modelId)
  const setProvider = (providerId: ProviderId) => onChange(providerId === "auto" ? { providerId: "auto", modelId: "auto", effort: "auto" } : { providerId, modelId: "auto", effort: "auto" })
  const setModel = (modelId: ModelId) => {
    const model = modelById(modelId)
    onChange(model ? { providerId: model.providerId, modelId, effort: "auto" } : { providerId: "auto", modelId: "auto", effort: "auto" })
  }

  const providerOptions = useMemo<SelectOption[]>(
    () => [
      { value: "auto", label: "Авто" },
      ...providers.map((provider) => ({
        value: provider.id,
        label: provider.state === "connected" ? provider.name : `${provider.name} — не настроен`,
        disabled: provider.state !== "connected",
      })),
    ],
    [],
  )

  const modelOptions = useMemo<Array<SelectOption | SelectOptionGroup>>(() => {
    const auto: SelectOption = { value: "auto", label: "Авто" }
    if (value.providerId !== "auto") {
      return [
        auto,
        ...models
          .filter((model) => model.providerId === value.providerId)
          .map((model) => ({ value: model.id, label: model.name, disabled: !isConnected(model.providerId) })),
      ]
    }
    const groups = providers
      .map((provider) => ({
        label: provider.name,
        options: models
          .filter((model) => model.providerId === provider.id)
          .map((model) => ({ value: model.id, label: model.name, disabled: !isConnected(provider.id) })),
      }))
      .filter((group) => group.options.length > 0)
    return [auto, ...groups]
  }, [value.providerId])

  const effortOptions = useMemo<SelectOption[]>(
    () => [
      { value: "auto", label: "Авто" },
      ...(selectedModel?.efforts ?? []).map((effort) => ({ value: effort, label: effortLabels[effort] })),
    ],
    [selectedModel],
  )

  return (
    <div className={cn("grid min-w-0 gap-2", stacked ? "grid-cols-1" : compact ? "grid-cols-1 sm:grid-cols-[minmax(110px,0.8fr)_minmax(150px,1.25fr)_minmax(110px,0.8fr)]" : "grid-cols-1 sm:grid-cols-3")}>
      {showProvider ? (
        <div className="flex min-w-0 flex-col gap-1">
          <span className="text-[0.6875rem] text-subtle">Провайдер</span>
          <SelectField aria-label="Провайдер" options={providerOptions} value={value.providerId} onValueChange={(next) => setProvider(next as ProviderId)} />
        </div>
      ) : null}
      <div className="flex min-w-0 flex-col gap-1">
        <span className="text-[0.6875rem] text-subtle">Модель</span>
        <SelectField aria-label="Модель" options={modelOptions} value={value.modelId} onValueChange={(next) => setModel(next as ModelId)} />
      </div>
      <div className="flex min-w-0 flex-col gap-1">
        <span className="text-[0.6875rem] text-subtle">Усилие</span>
        <SelectField aria-label="Усилие" options={effortOptions} value={value.effort} disabled={!selectedModel} onValueChange={(next) => onChange({ ...value, effort: next as EffortId })} />
      </div>
    </div>
  )
}
