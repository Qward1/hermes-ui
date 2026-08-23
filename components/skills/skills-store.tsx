"use client"

import { createContext, useCallback, useContext, useMemo, useState } from "react"
import { services } from "@/data/services"
import {
  agentNameById,
  type Skill,
  type SkillProposal,
  type Workflow,
  type WorkflowRun,
} from "@/lib/skills-data"

/** Mock clock, same convention as the pipeline store. */
function now(): string {
  return new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" })
}

let seq = 0
const nextId = (prefix: string) => `${prefix}-${Date.now()}-${seq++}`

export type SkillRunResult = {
  skillId: string
  at: string
  executor: string
  summary: string
  projectSlug?: string
}

export type WorkflowRunResult = {
  workflowId: string
  at: string
  chain: string
  projectSlug?: string
  /** Set when the launch also produced a Pipeline task. */
  taskId?: string
}

type Store = {
  skills: Skill[]
  workflows: Workflow[]
  proposals: SkillProposal[]
  saveSkill: (skill: Skill) => void
  removeSkill: (id: string) => void
  toggleSkill: (id: string) => void
  /** Records a mock run and returns what to show in the sheet. */
  runSkill: (input: { skillId: string; payload: string; executor: string; projectSlug?: string }) => SkillRunResult
  acceptProposal: (id: string) => Skill | undefined
  dismissProposal: (id: string) => void
  saveWorkflow: (workflow: Workflow) => void
  removeWorkflow: (id: string) => void
  runWorkflow: (input: { workflowId: string; projectSlug?: string; taskId?: string }) => WorkflowRunResult | undefined
}

const SkillsContext = createContext<Store | null>(null)

export function SkillsProvider({ children }: { children: React.ReactNode }) {
  const [skills, setSkills] = useState<Skill[]>(() => services.skills.listSkills())
  const [workflows, setWorkflows] = useState<Workflow[]>(() => services.skills.listWorkflows())
  const [proposals, setProposals] = useState<SkillProposal[]>(() => services.skills.listProposals())

  const saveSkill = useCallback((skill: Skill) => {
    setSkills((current) =>
      current.some((entry) => entry.id === skill.id)
        ? current.map((entry) => (entry.id === skill.id ? skill : entry))
        : [...current, skill],
    )
  }, [])

  const removeSkill = useCallback((id: string) => {
    // Built-in skills are protected at the UI level, but guard here too.
    setSkills((current) => current.filter((entry) => entry.id !== id || entry.source === "builtin"))
  }, [])

  const toggleSkill = useCallback((id: string) => {
    setSkills((current) =>
      current.map((entry) => (entry.id === id ? { ...entry, enabled: !entry.enabled } : entry)),
    )
  }, [])

  const runSkill = useCallback<Store["runSkill"]>(({ skillId, payload, executor, projectSlug }) => {
    const at = `Сегодня, ${now()}`
    const trimmed = payload.trim()
    const preview = trimmed.length > 60 ? `${trimmed.slice(0, 60)}…` : trimmed
    const summary = preview || "Запуск без входных данных"

    setSkills((current) =>
      current.map((entry) =>
        entry.id === skillId
          ? {
              ...entry,
              lastUsedAt: at,
              usage: [{ id: nextId("use"), at, by: executor, text: summary, projectSlug }, ...entry.usage],
            }
          : entry,
      ),
    )

    return { skillId, at, executor, summary, projectSlug }
  }, [])

  const acceptProposal = useCallback<Store["acceptProposal"]>(
    (id) => {
      const proposal = proposals.find((entry) => entry.id === id)
      if (!proposal) return undefined

      const created: Skill = {
        id: nextId("skill"),
        name: proposal.name,
        description: proposal.description,
        whenToUse: proposal.whenToUse,
        instructions: proposal.instructions,
        source: "hermes",
        enabled: true,
        agentIds: proposal.agentIds,
        tools: proposal.tools,
        projectSlugs: [],
        usage: [],
      }

      setSkills((current) => [created, ...current])
      setProposals((current) => current.filter((entry) => entry.id !== id))
      return created
    },
    [proposals],
  )

  const dismissProposal = useCallback<Store["dismissProposal"]>((id) => {
    setProposals((current) => current.filter((entry) => entry.id !== id))
  }, [])

  const saveWorkflow = useCallback((workflow: Workflow) => {
    setWorkflows((current) =>
      current.some((entry) => entry.id === workflow.id)
        ? current.map((entry) => (entry.id === workflow.id ? workflow : entry))
        : [...current, workflow],
    )
  }, [])

  const removeWorkflow = useCallback((id: string) => {
    setWorkflows((current) => current.filter((entry) => entry.id !== id))
  }, [])

  const runWorkflow = useCallback<Store["runWorkflow"]>(
    ({ workflowId, projectSlug, taskId }) => {
      const workflow = workflows.find((entry) => entry.id === workflowId)
      if (!workflow) return undefined

      const at = `Сегодня, ${now()}`
      const run: WorkflowRun = {
        id: nextId("run"),
        at,
        outcome: "done",
        note: taskId ? "Создана задача в пайплайне" : undefined,
      }

      setWorkflows((current) =>
        current.map((entry) =>
          entry.id === workflowId
            ? { ...entry, lastRunAt: "только что", runs: [run, ...entry.runs] }
            : entry,
        ),
      )

      return {
        workflowId,
        at,
        chain: workflow.steps.map((step) => agentNameById(step.agentId)).join(" → "),
        projectSlug,
        taskId,
      }
    },
    [workflows],
  )

  const value = useMemo(
    () => ({
      skills,
      workflows,
      proposals,
      saveSkill,
      removeSkill,
      toggleSkill,
      runSkill,
      acceptProposal,
      dismissProposal,
      saveWorkflow,
      removeWorkflow,
      runWorkflow,
    }),
    [
      skills,
      workflows,
      proposals,
      saveSkill,
      removeSkill,
      toggleSkill,
      runSkill,
      acceptProposal,
      dismissProposal,
      saveWorkflow,
      removeWorkflow,
      runWorkflow,
    ],
  )

  return <SkillsContext.Provider value={value}>{children}</SkillsContext.Provider>
}

export function useSkills(): Store {
  const context = useContext(SkillsContext)
  if (!context) throw new Error("useSkills must be used inside SkillsProvider")
  return context
}
