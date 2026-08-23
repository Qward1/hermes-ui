"use client"

import { createContext, useCallback, useContext, useMemo, useState } from "react"
import { services } from "@/data/services"
import { projectNameBySlug, type Agent } from "@/lib/agents-data"

type Store = {
  agents: Agent[]
  save: (agent: Agent) => void
  remove: (id: string) => void
  toggleEnabled: (id: string) => void
  assign: (id: string, input: { title: string; projectSlug?: string }) => void
  stop: (id: string) => void
}

const AgentsContext = createContext<Store | null>(null)

/** Kept at the /agents layout so list and detail share one local state. */
export function AgentsProvider({ children }: { children: React.ReactNode }) {
  const [agents, setAgents] = useState<Agent[]>(() => services.agents.list())

  const save = useCallback((agent: Agent) => {
    setAgents((current) =>
      current.some((entry) => entry.id === agent.id)
        ? current.map((entry) => (entry.id === agent.id ? agent : entry))
        : [...current, agent],
    )
  }, [])

  const remove = useCallback((id: string) => {
    setAgents((current) => current.filter((entry) => entry.id !== id))
  }, [])

  const toggleEnabled = useCallback((id: string) => {
    setAgents((current) =>
      current.map((entry) => {
        if (entry.id !== id || entry.locked) return entry
        if (entry.status === "disabled") return { ...entry, status: "idle" }
        // Switching off also clears whatever it was doing.
        return { ...entry, status: "disabled", current: undefined }
      }),
    )
  }, [])

  const assign = useCallback((id: string, input: { title: string; projectSlug?: string }) => {
    setAgents((current) =>
      current.map((entry) =>
        entry.id === id
          ? {
              ...entry,
              status: "working",
              lastActiveAt: "сейчас",
              tasksToday: entry.tasksToday + 1,
              current: {
                title: input.title,
                projectSlug: input.projectSlug,
                elapsed: "только начал",
                lastStep: "Принял задачу",
              },
            }
          : entry,
      ),
    )
  }, [])

  const stop = useCallback((id: string) => {
    setAgents((current) =>
      current.map((entry) => {
        if (entry.id !== id || !entry.current) return entry
        const run = {
          id: `run-${Date.now()}`,
          title: entry.current.title,
          project: projectNameBySlug(entry.current.projectSlug),
          outcome: "stopped" as const,
          finishedAt: "только что",
        }
        return {
          ...entry,
          status: "idle",
          current: undefined,
          lastActiveAt: "только что",
          history: [run, ...entry.history],
        }
      }),
    )
  }, [])

  const value = useMemo(
    () => ({ agents, save, remove, toggleEnabled, assign, stop }),
    [agents, save, remove, toggleEnabled, assign, stop],
  )

  return <AgentsContext.Provider value={value}>{children}</AgentsContext.Provider>
}

export function useAgents(): Store {
  const context = useContext(AgentsContext)
  if (!context) throw new Error("useAgents must be used inside AgentsProvider")
  return context
}
