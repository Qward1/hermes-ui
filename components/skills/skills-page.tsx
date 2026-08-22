"use client"

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { Plus, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { agentNameById, skillFilters, workflowFilters, type Skill, type SkillFilter, type Workflow, type WorkflowFilter } from "@/lib/skills-data"
import { projects } from "@/lib/projects-data"
import { useSkills } from "@/components/skills/skills-store"
import { SkillRow, WorkflowRow } from "@/components/skills/skills-primitives"
import { SkillDrawer } from "@/components/skills/skill-drawer"
import { SkillEditor } from "@/components/skills/skill-editor"
import { RunSkillSheet } from "@/components/skills/run-skill-sheet"
import { SkillProposalCard } from "@/components/skills/skill-proposal-card"
import { WorkflowDrawer } from "@/components/skills/workflow-drawer"
import { WorkflowEditor } from "@/components/skills/workflow-editor"
import { RunWorkflowSheet } from "@/components/skills/run-workflow-sheet"

type View = "skills" | "workflows"

/** Segmented switcher — stays simple enough to survive narrow screens. */
function ViewSwitcher({ view, onChange }: { view: View; onChange: (view: View) => void }) {
  const items: { id: View; label: string }[] = [
    { id: "skills", label: "Навыки" },
    { id: "workflows", label: "Workflows" },
  ]

  return (
    <div role="tablist" aria-label="Вид раздела" className="flex gap-1 rounded-lg bg-elevated/60 p-1">
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          role="tab"
          aria-selected={view === item.id}
          onClick={() => onChange(item.id)}
          className={cn(
            "h-8 flex-1 rounded-md px-3 text-[0.8125rem] font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60 sm:flex-none",
            view === item.id
              ? "bg-surface text-foreground"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {item.label}
        </button>
      ))}
    </div>
  )
}

function FilterTabs<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: readonly { id: T; label: string }[]
  value: T
  onChange: (value: T) => void
  label: string
}) {
  return (
    <div role="tablist" aria-label={label} className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-0.5">
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          role="tab"
          aria-selected={value === option.id}
          onClick={() => onChange(option.id)}
          className={cn(
            "h-8 shrink-0 rounded-lg px-2.5 text-[0.75rem] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
            value === option.id
              ? "bg-brand-muted text-brand"
              : "text-muted-foreground hover:bg-elevated hover:text-foreground",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

function EmptyState({ title, hint }: { title: string; hint: string }) {
  return (
    <div className="flex flex-col items-center gap-1 px-4 py-12 text-center">
      <p className="text-[0.8125rem] font-medium text-foreground">{title}</p>
      <p className="max-w-[26rem] text-[0.75rem] leading-relaxed text-pretty text-muted-foreground">{hint}</p>
    </div>
  )
}

export function SkillsPage() {
  const router = useRouter()
  const {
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
  } = useSkills()

  const [view, setView] = useState<View>("skills")
  const [query, setQuery] = useState("")
  const [skillFilter, setSkillFilter] = useState<SkillFilter>("all")
  const [workflowFilter, setWorkflowFilter] = useState<WorkflowFilter>("all")
  const [projectScope, setProjectScope] = useState("all")

  // Skills state
  const [openSkillId, setOpenSkillId] = useState<string | null>(null)
  const [editorOpen, setEditorOpen] = useState(false)
  const [editingSkill, setEditingSkill] = useState<Skill | null>(null)
  const [runSkillId, setRunSkillId] = useState<string | null>(null)

  // Workflows state
  const [openWorkflowId, setOpenWorkflowId] = useState<string | null>(null)
  const [workflowEditorOpen, setWorkflowEditorOpen] = useState(false)
  const [editingWorkflow, setEditingWorkflow] = useState<Workflow | null>(null)
  const [runWorkflowId, setRunWorkflowId] = useState<string | null>(null)

  const hermesCount = skills.filter((skill) => skill.source === "hermes").length

  const filteredSkills = useMemo(() => {
    const words = query.trim().toLowerCase()
    return skills.filter((skill) => {
      if (skillFilter === "builtin" && skill.source !== "builtin") return false
      if (skillFilter === "user" && skill.source !== "user") return false
      if (skillFilter === "hermes" && skill.source !== "hermes") return false
      if (!words) return true
      const agentNames = skill.agentIds.map((id) => agentNameById(id)).join(" ")
      const haystack = `${skill.name} ${skill.description} ${skill.whenToUse} ${agentNames} ${skill.tools.join(" ")}`
      return haystack.toLowerCase().includes(words)
    })
  }, [skills, skillFilter, query])

  const filteredWorkflows = useMemo(() => {
    const words = query.trim().toLowerCase()
    let list = workflows

    if (workflowFilter === "recent") list = list.filter((workflow) => Boolean(workflow.lastRunAt))
    if (workflowFilter === "project" && projectScope !== "all") {
      list = list.filter((workflow) => workflow.projectSlugs.includes(projectScope))
    }

    if (!words) return list
    return list.filter((workflow) => {
      const agentNames = workflow.steps.map((step) => agentNameById(step.agentId)).join(" ")
      const stepTitles = workflow.steps.map((step) => step.title).join(" ")
      const haystack = `${workflow.name} ${workflow.description} ${agentNames} ${stepTitles}`
      return haystack.toLowerCase().includes(words)
    })
  }, [workflows, workflowFilter, projectScope, query])

  const openSkill = skills.find((skill) => skill.id === openSkillId) ?? null
  const runningSkill = skills.find((skill) => skill.id === runSkillId) ?? null
  const openWorkflow = workflows.find((workflow) => workflow.id === openWorkflowId) ?? null
  const runningWorkflow = workflows.find((workflow) => workflow.id === runWorkflowId) ?? null

  const createLabel = view === "skills" ? "Навык" : "Workflow"

  const startCreate = () => {
    if (view === "skills") {
      setEditingSkill(null)
      setEditorOpen(true)
    } else {
      setEditingWorkflow(null)
      setWorkflowEditorOpen(true)
    }
  }

  return (
    <div className="flex flex-col gap-4 px-4 py-4 sm:px-6 md:gap-5 md:py-6">
      <header className="flex flex-col gap-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-[1.0625rem] font-semibold text-foreground">Навыки</h1>
            <p className="mt-0.5 text-[0.75rem] text-muted-foreground">
              {skills.length} доступно · {hermesCount} создано Hermes
            </p>
          </div>

          <Button size="sm" onClick={startCreate} className="min-w-24 px-3">
            <Plus className="size-3.5" />
            {createLabel}
          </Button>
        </div>

        <ViewSwitcher view={view} onChange={setView} />

        <div className="flex flex-col gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-subtle" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={
                view === "skills" ? "Поиск по названию, агенту или инструменту" : "Поиск по названию или шагу"
              }
              aria-label="Поиск"
              className="h-9 w-full rounded-lg border border-input bg-surface pr-2.5 pl-8 text-[0.8125rem] text-foreground transition-colors outline-none placeholder:text-subtle focus-visible:ring-2 focus-visible:ring-ring/60"
            />
          </div>

          {view === "skills" ? (
            <FilterTabs
              label="Фильтр навыков"
              options={skillFilters}
              value={skillFilter}
              onChange={setSkillFilter}
            />
          ) : (
            <div className="flex flex-col gap-2">
              <FilterTabs
                label="Фильтр workflows"
                options={workflowFilters}
                value={workflowFilter}
                onChange={setWorkflowFilter}
              />
              {workflowFilter === "project" ? (
                <select
                  value={projectScope}
                  onChange={(event) => setProjectScope(event.target.value)}
                  aria-label="Проект"
                  className="h-9 w-full rounded-lg border border-input bg-surface px-2.5 text-[0.8125rem] text-foreground transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60 sm:max-w-xs"
                >
                  <option value="all">Все проекты</option>
                  {projects.map((project) => (
                    <option key={project.slug} value={project.slug}>
                      {project.name}
                    </option>
                  ))}
                </select>
              ) : null}
            </div>
          )}
        </div>
      </header>

      {view === "skills" ? (
        <div className="flex flex-col gap-4">
          {proposals.length && !query.trim() ? (
            <div className="flex flex-col gap-2">
              {proposals.map((proposal) => (
                <SkillProposalCard
                  key={proposal.id}
                  proposal={proposal}
                  onAccept={() => {
                    const created = acceptProposal(proposal.id)
                    if (created) setOpenSkillId(created.id)
                  }}
                  onDismiss={() => dismissProposal(proposal.id)}
                />
              ))}
            </div>
          ) : null}

          {filteredSkills.length ? (
            <ul className="-mx-2.5 flex flex-col divide-y divide-border/50">
              {filteredSkills.map((skill) => (
                <SkillRow key={skill.id} skill={skill} onOpen={() => setOpenSkillId(skill.id)} />
              ))}
            </ul>
          ) : (
            <EmptyState
              title="Навыки не найдены"
              hint="Измените фильтр или поисковый запрос. Можно также создать новый навык."
            />
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {filteredWorkflows.length ? (
            <ul className="-mx-2.5 flex flex-col divide-y divide-border/50">
              {filteredWorkflows.map((workflow) => (
                <WorkflowRow
                  key={workflow.id}
                  workflow={workflow}
                  onOpen={() => setOpenWorkflowId(workflow.id)}
                />
              ))}
            </ul>
          ) : (
            <EmptyState
              title="Workflows не найдены"
              hint="Workflow — это последовательность шагов, которую можно запускать повторно."
            />
          )}
        </div>
      )}

      <SkillDrawer
        skill={openSkill}
        onClose={() => setOpenSkillId(null)}
        onRun={() => {
          if (!openSkill) return
          setRunSkillId(openSkill.id)
        }}
        onEdit={() => {
          if (!openSkill) return
          setEditingSkill(openSkill)
          setEditorOpen(true)
        }}
        onToggle={() => {
          if (!openSkill) return
          toggleSkill(openSkill.id)
        }}
        onDelete={() => {
          if (!openSkill) return
          removeSkill(openSkill.id)
          setOpenSkillId(null)
        }}
      />

      <SkillEditor
        open={editorOpen}
        skill={editingSkill}
        onClose={() => {
          setEditorOpen(false)
          setEditingSkill(null)
        }}
        onSave={(skill) => {
          saveSkill(skill)
          setEditorOpen(false)
          setEditingSkill(null)
          setOpenSkillId(skill.id)
        }}
      />

      <RunSkillSheet
        skill={runningSkill}
        onClose={() => setRunSkillId(null)}
        onRun={({ payload, executor, projectSlug }) =>
          runSkill({ skillId: runningSkill!.id, payload, executor, projectSlug })
        }
      />

      <WorkflowDrawer
        workflow={openWorkflow}
        skills={skills}
        onClose={() => setOpenWorkflowId(null)}
        onRun={() => {
          if (!openWorkflow) return
          setRunWorkflowId(openWorkflow.id)
        }}
        onEdit={() => {
          if (!openWorkflow) return
          setEditingWorkflow(openWorkflow)
          setWorkflowEditorOpen(true)
        }}
        onDelete={() => {
          if (!openWorkflow) return
          removeWorkflow(openWorkflow.id)
          setOpenWorkflowId(null)
        }}
      />

      <WorkflowEditor
        open={workflowEditorOpen}
        workflow={editingWorkflow}
        skills={skills}
        onClose={() => {
          setWorkflowEditorOpen(false)
          setEditingWorkflow(null)
        }}
        onSave={(workflow) => {
          saveWorkflow(workflow)
          setWorkflowEditorOpen(false)
          setEditingWorkflow(null)
          setOpenWorkflowId(workflow.id)
        }}
      />

      <RunWorkflowSheet
        workflow={runningWorkflow}
        onClose={() => setRunWorkflowId(null)}
        onLaunch={(input) => runWorkflow({ workflowId: runningWorkflow!.id, ...input })}
        onOpenPipeline={() => router.push("/tasks/pipeline")}
      />
    </div>
  )
}
