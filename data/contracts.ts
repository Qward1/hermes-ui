import type { Agent } from "@/lib/agents-data"
import type { Automation } from "@/lib/automations-data"
import type { CodexJob } from "@/lib/codex-data"
import type { Conversation } from "@/lib/conversations-data"
import type { MemoryItem } from "@/lib/memory-data"
import type { MemorySourceEntry } from "@/lib/memory-sources-data"
import type { ModelDefinition, ModelPreference } from "@/lib/models-data"
import type { AgentExecution } from "@/lib/pipeline-data"
import type { ProjectDetail } from "@/lib/projects-data"
import type { Skill, SkillProposal, Workflow } from "@/lib/skills-data"
import type { DataSource, Resource, SystemComponent, UserSettings } from "@/lib/system-data"
import type { Task } from "@/lib/tasks-data"
import type { VaultFile } from "@/lib/vault-data"

export interface TasksService {
  list(): Task[]
  get(id: string): Task | undefined
}

export interface PipelineService {
  listExecutions(): AgentExecution[]
}

export interface ProjectsService {
  list(): ProjectDetail[]
  get(slug: string): ProjectDetail | undefined
}

export interface AgentsService {
  list(): Agent[]
  get(id: string): Agent | undefined
}

export interface ChatsService {
  list(): Conversation[]
  get(id: string): Conversation | undefined
}

export interface CodexService {
  listJobs(): CodexJob[]
  getJob(id: string): CodexJob | undefined
}

export interface MemoryService {
  listRecords(): MemoryItem[]
  getRecord(id: string): MemoryItem | undefined
  listVaultFiles(): VaultFile[]
  listSources(): MemorySourceEntry[]
}

export interface SkillsService {
  listSkills(): Skill[]
  listProposals(): SkillProposal[]
  listWorkflows(): Workflow[]
}

export interface AutomationsService {
  list(): Automation[]
}

export interface SystemService {
  listComponents(): SystemComponent[]
  listResources(): Resource[]
  listDataSources(): DataSource[]
  getDefaultSettings(): UserSettings
}

export interface ModelsService {
  listModels(): ModelDefinition[]
  getAssignments(): Record<string, ModelPreference>
}

export interface FrontendServices {
  tasks: TasksService
  pipeline: PipelineService
  projects: ProjectsService
  agents: AgentsService
  chats: ChatsService
  codex: CodexService
  memory: MemoryService
  skills: SkillsService
  automations: AutomationsService
  system: SystemService
  models: ModelsService
}
