"use client"

import { createContext, useCallback, useContext, useMemo, useState } from "react"
import { services } from "@/data/services"
import {
  normalizePreference,
  type EffortId,
  type ModelId,
  type ModelPreference,
  type ProviderId,
} from "@/lib/models-data"

type Store = {
  assignments: Record<string, ModelPreference>
  getPreference: (id: string) => ModelPreference
  setPreference: (id: string, preference: ModelPreference) => void
  setModel: (id: string, modelId: ModelId) => void
  setProvider: (id: string, providerId: ProviderId) => void
  setEffort: (id: string, effort: EffortId) => void
}

const fallback: ModelPreference = { providerId: "auto", modelId: "auto", effort: "auto" }
const ModelsContext = createContext<Store | null>(null)

export function ModelsProvider({ children }: { children: React.ReactNode }) {
  const [assignments, setAssignments] = useState(() => services.models.getAssignments())
  const getPreference = useCallback((id: string) => assignments[id] ?? fallback, [assignments])
  const setPreference = useCallback((id: string, preference: ModelPreference) => {
    setAssignments((current) => ({ ...current, [id]: normalizePreference(preference) }))
  }, [])
  const setModel = useCallback((id: string, modelId: ModelId) => {
    setAssignments((current) => ({ ...current, [id]: normalizePreference({ ...(current[id] ?? fallback), modelId }) }))
  }, [])
  const setProvider = useCallback((id: string, providerId: ProviderId) => {
    setAssignments((current) => {
      const currentPreference = current[id] ?? fallback
      return {
        ...current,
        [id]: providerId === "auto"
          ? fallback
          : normalizePreference({ ...currentPreference, providerId, modelId: currentPreference.providerId === providerId ? currentPreference.modelId : "auto" }),
      }
    })
  }, [])
  const setEffort = useCallback((id: string, effort: EffortId) => {
    setAssignments((current) => ({ ...current, [id]: normalizePreference({ ...(current[id] ?? fallback), effort }) }))
  }, [])

  const value = useMemo(() => ({ assignments, getPreference, setPreference, setModel, setProvider, setEffort }), [assignments, getPreference, setPreference, setModel, setProvider, setEffort])
  return <ModelsContext.Provider value={value}>{children}</ModelsContext.Provider>
}

export function useModels() {
  const context = useContext(ModelsContext)
  if (!context) throw new Error("useModels must be used inside ModelsProvider")
  return context
}
