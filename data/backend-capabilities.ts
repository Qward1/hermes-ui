export type BackendCapabilityStatus = "ready-for-adapter" | "needs-contract" | "needs-backend"

export type BackendCapability = {
  domain: string
  owner: string
  status: BackendCapabilityStatus
  frontendBoundary: string
  requiredOperations: readonly string[]
}

/**
 * Implementation map for a future Hermes backend. It deliberately records
 * operations rather than inventing transport payloads or server schemas.
 */
export const backendCapabilities: readonly BackendCapability[] = [
  { domain: "tasks", owner: "TasksProvider", status: "ready-for-adapter", frontendBoundary: "services.tasks", requiredOperations: ["list", "get", "create", "update"] },
  { domain: "pipeline", owner: "PipelineProvider", status: "needs-contract", frontendBoundary: "services.pipeline", requiredOperations: ["list executions", "retry", "cancel"] },
  { domain: "projects", owner: "Projects pages", status: "ready-for-adapter", frontendBoundary: "services.projects", requiredOperations: ["list", "get"] },
  { domain: "agents", owner: "AgentsProvider", status: "needs-contract", frontendBoundary: "services.agents", requiredOperations: ["list", "get", "create", "update", "assign task"] },
  { domain: "chats", owner: "Chats pages", status: "needs-backend", frontendBoundary: "services.chats", requiredOperations: ["list conversations", "get conversation", "send message"] },
  { domain: "codex", owner: "Codex pages", status: "needs-contract", frontendBoundary: "services.codex", requiredOperations: ["list jobs", "get job", "create job", "stop job"] },
  { domain: "memory", owner: "Memory pages", status: "needs-contract", frontendBoundary: "services.memory", requiredOperations: ["list records", "get record", "list vault files", "list sources"] },
  { domain: "skills", owner: "SkillsProvider", status: "needs-contract", frontendBoundary: "services.skills", requiredOperations: ["list", "create", "update", "run", "review proposal"] },
  { domain: "automations", owner: "Automations page", status: "needs-contract", frontendBoundary: "services.automations", requiredOperations: ["list", "create", "update", "run", "pause"] },
  { domain: "system", owner: "System and settings pages", status: "needs-backend", frontendBoundary: "services.system", requiredOperations: ["health", "resources", "data sources", "settings"] },
  { domain: "models", owner: "ModelsProvider", status: "needs-contract", frontendBoundary: "services.models", requiredOperations: ["list models", "get assignments", "save assignments"] },
] as const
