import { agents } from "@/lib/agents-data"
import { automations } from "@/lib/automations-data"
import { codexJobs } from "@/lib/codex-data"
import { conversations } from "@/lib/conversations-data"
import { memories } from "@/lib/memory-data"
import { memorySourceEntries } from "@/lib/memory-sources-data"
import { initialAssignments, models } from "@/lib/models-data"
import { executions } from "@/lib/pipeline-data"
import { projects } from "@/lib/projects-data"
import { skillProposals, skills, workflows } from "@/lib/skills-data"
import { dataSources, defaultSettings, resources, systemComponents } from "@/lib/system-data"
import { tasks } from "@/lib/tasks-data"
import { initialVaultFiles } from "@/lib/vault-data"
import type { FrontendServices } from "@/data/contracts"

export const mockServices: FrontendServices = {
  tasks: {
    list: () => [...tasks],
    get: (id) => tasks.find((task) => task.id === id),
  },
  pipeline: {
    listExecutions: () => [...executions],
  },
  projects: {
    list: () => [...projects],
    get: (slug) => projects.find((project) => project.slug === slug),
  },
  agents: {
    list: () => [...agents],
    get: (id) => agents.find((agent) => agent.id === id),
  },
  chats: {
    list: () => [...conversations],
    get: (id) => conversations.find((conversation) => conversation.id === id),
  },
  codex: {
    listJobs: () => [...codexJobs],
    getJob: (id) => codexJobs.find((job) => job.id === id),
  },
  memory: {
    listRecords: () => [...memories],
    getRecord: (id) => memories.find((record) => record.id === id),
    listVaultFiles: () => [...initialVaultFiles],
    listSources: () => [...memorySourceEntries],
  },
  skills: {
    listSkills: () => [...skills],
    listProposals: () => [...skillProposals],
    listWorkflows: () => [...workflows],
  },
  automations: {
    list: () => [...automations],
  },
  system: {
    listComponents: () => [...systemComponents],
    listResources: () => [...resources],
    listDataSources: () => [...dataSources],
    getDefaultSettings: () => ({ ...defaultSettings }),
  },
  models: {
    listModels: () => [...models],
    getAssignments: () => ({ ...initialAssignments }),
  },
}
