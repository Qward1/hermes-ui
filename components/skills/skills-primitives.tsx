import { ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"
import {
  agentNameById,
  scopeLabel,
  skillSourceShort,
  stepsLabel,
  uniqueAgentNames,
  type Skill,
  type Workflow,
} from "@/lib/skills-data"

/** Small neutral chip, matching the Agents section. */
export function Chip({ children, muted }: { children: React.ReactNode; muted?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-2 py-1 text-[0.6875rem]",
        muted ? "bg-elevated/60 text-muted-foreground" : "bg-brand-muted text-brand",
      )}
    >
      {children}
    </span>
  )
}

/** Source is metadata, not status — kept quiet on purpose. */
export function SourceTag({ source }: { source: Skill["source"] }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-md px-1.5 py-0.5 text-[0.6875rem]",
        source === "hermes"
          ? "bg-brand-muted text-brand"
          : source === "user"
            ? "bg-elevated/60 text-muted-foreground"
            : "bg-elevated/40 text-subtle",
      )}
    >
      {skillSourceShort[source]}
    </span>
  )
}

export function StateTag({ enabled }: { enabled: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 text-[0.6875rem]",
        enabled ? "text-success" : "text-subtle",
      )}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {enabled ? "Активен" : "Отключён"}
    </span>
  )
}

/** One dense, scannable line per skill. */
export function SkillRow({ skill, onOpen }: { skill: Skill; onOpen: () => void }) {
  const agentNames = skill.agentIds.map((id) => agentNameById(id))

  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        className={cn(
          "group flex w-full items-start gap-3 rounded-lg px-2.5 py-3 text-left transition-colors outline-none hover:bg-surface focus-visible:ring-2 focus-visible:ring-ring/60",
          !skill.enabled && "opacity-70",
        )}
      >
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-2.5 gap-y-1">
            <p className="text-[0.8125rem] font-medium text-foreground">{skill.name}</p>
            <p className="min-w-0 truncate text-[0.75rem] text-muted-foreground">{skill.description}</p>
          </div>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <StateTag enabled={skill.enabled} />
            <SourceTag source={skill.source} />
          </div>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.6875rem] text-subtle">
            {agentNames.length ? (
              <span className="min-w-0 truncate">{agentNames.join(", ")}</span>
            ) : (
              <span className="shrink-0">Без агентов</span>
            )}
            {skill.tools.length ? (
              <>
                <span aria-hidden className="text-subtle/50">
                  ·
                </span>
                <span className="shrink-0">{skill.tools.join(" · ")}</span>
              </>
            ) : null}
            {skill.lastUsedAt ? (
              <>
                <span aria-hidden className="text-subtle/50">
                  ·
                </span>
                <span className="truncate">Использован: {skill.lastUsedAt}</span>
              </>
            ) : null}
          </div>
        </div>

        <ChevronRight className="mt-0.5 size-4 shrink-0 text-subtle/70 transition-colors group-hover:text-muted-foreground" />
      </button>
    </li>
  )
}

/** One line per workflow: shape of the process, not its internals. */
export function WorkflowRow({ workflow, onOpen }: { workflow: Workflow; onOpen: () => void }) {
  const agentNames = uniqueAgentNames(workflow.steps)

  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        className="group flex w-full items-start gap-3 rounded-lg px-2.5 py-3 text-left transition-colors outline-none hover:bg-surface focus-visible:ring-2 focus-visible:ring-ring/60"
      >
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-2.5 gap-y-1">
            <p className="text-[0.8125rem] font-medium text-foreground">{workflow.name}</p>
            <p className="min-w-0 truncate text-[0.75rem] text-muted-foreground">{workflow.description}</p>
          </div>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.6875rem] text-muted-foreground">
            <span className="shrink-0 tabular-nums">{stepsLabel(workflow.steps.length)}</span>
            {agentNames.length ? (
              <>
                <span aria-hidden className="text-subtle/50">
                  ·
                </span>
                <span className="min-w-0 truncate">{agentNames.join(" · ")}</span>
              </>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.6875rem] text-subtle">
            <span className="truncate">{scopeLabel(workflow.projectSlugs)}</span>
            {workflow.lastRunAt ? (
              <>
                <span aria-hidden className="text-subtle/50">
                  ·
                </span>
                <span className="shrink-0">Последний запуск: {workflow.lastRunAt}</span>
              </>
            ) : (
              <>
                <span aria-hidden className="text-subtle/50">
                  ·
                </span>
                <span className="shrink-0">Ещё не запускался</span>
              </>
            )}
          </div>
        </div>

        <ChevronRight className="mt-0.5 size-4 shrink-0 text-subtle/70 transition-colors group-hover:text-muted-foreground" />
      </button>
    </li>
  )
}

/** Numbered vertical step list, shared by detail view and run preview. */
export function StepList({
  steps,
  skillName,
}: {
  steps: Workflow["steps"]
  skillName?: (id: string) => string
}) {
  return (
    <ol className="flex flex-col gap-1.5">
      {steps.map((step, index) => (
        <li key={step.id} className="flex items-start gap-2.5 rounded-lg bg-elevated/60 px-2.5 py-2">
          <span className="mt-0.5 w-3.5 shrink-0 text-[0.6875rem] text-subtle tabular-nums">{index + 1}</span>
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <p className="text-[0.8125rem] leading-snug font-medium text-foreground">
              {agentNameById(step.agentId)}
            </p>
            <p className="text-[0.75rem] leading-snug text-muted-foreground">{step.title}</p>
            {step.instruction ? (
              <p className="text-[0.6875rem] leading-relaxed text-subtle">{step.instruction}</p>
            ) : null}
            {step.skillId && skillName ? (
              <p className="mt-0.5 text-[0.6875rem] text-subtle">Навык: {skillName(step.skillId)}</p>
            ) : null}
          </div>
        </li>
      ))}
    </ol>
  )
}
