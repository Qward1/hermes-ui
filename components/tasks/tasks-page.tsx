"use client"

import { useMemo, useState } from "react"
import { Plus } from "lucide-react"
import { Section } from "@/components/ui/section"
import { TaskRow } from "@/components/tasks/task-row"
import { TaskColumn } from "@/components/tasks/task-column"
import { TaskDrawer } from "@/components/tasks/task-drawer"
import { TasksToolbar, emptyFilters, type TaskFilters, type TaskView } from "@/components/tasks/tasks-toolbar"
import { PipelineBoard } from "@/components/tasks/pipeline/pipeline-board"
import { PipelineProvider } from "@/components/tasks/pipeline/pipeline-store"
import { TaskPipelineSection } from "@/components/tasks/pipeline/task-pipeline-section"
import {
  tasks as initialTasks,
  taskStatuses,
  dueBuckets,
  selectActiveTasks,
  selectClosedTasks,
  type Task,
  type TaskStatus,
} from "@/lib/tasks-data"

/** Groups for the list view: due-based, because the list answers "what now". */
function groupByDue(list: Task[]) {
  return dueBuckets
    .map((bucket) => ({
      ...bucket,
      items: list.filter((task) => task.status !== "done" && task.due?.bucket === bucket.id),
    }))
    .filter((group) => group.items.length > 0)
}

export function TasksPage({ linkedTaskId }: { linkedTaskId?: string }) {
  return (
    <PipelineProvider>
      <TasksPageInner linkedTaskId={linkedTaskId} />
    </PipelineProvider>
  )
}

function TasksPageInner({ linkedTaskId }: { linkedTaskId?: string }) {
  const [allTasks, setAllTasks] = useState<Task[]>(initialTasks)
  const [view, setView] = useState<TaskView>("list")
  const [query, setQuery] = useState("")
  const [filters, setFilters] = useState<TaskFilters>(emptyFilters)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(() =>
    linkedTaskId && initialTasks.some((task) => task.id === linkedTaskId) ? linkedTaskId : null,
  )
  const [draggingId, setDraggingId] = useState<string | null>(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()

    return allTasks.filter((task) => {
      if (q && !task.title.toLowerCase().includes(q) && !task.projectName.toLowerCase().includes(q)) {
        return false
      }
      if (filters.project !== "all" && task.projectSlug !== filters.project) return false
      if (filters.status !== "all" && task.status !== filters.status) return false
      if (filters.executor !== "all" && task.executorId !== filters.executor) return false
      if (filters.priority !== "all" && task.priority !== filters.priority) return false
      // "Мои" hides agent-owned work; "Доска", "Agent Pipeline" and "Все" show everything.
      if (view === "list" && task.executorId !== "me" && !task.run) return false
      return true
    })
  }, [allTasks, query, filters, view])

  const selectedTask = allTasks.find((task) => task.id === selectedId) ?? null
  const dueGroups = useMemo(() => groupByDue(filtered), [filtered])
  const doneTasks = useMemo(() => selectClosedTasks(filtered), [filtered])
  const undated = useMemo(
    () => filtered.filter((task) => task.status !== "done" && !task.due),
    [filtered],
  )

  const toggleDone = (id: string) =>
    setAllTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, status: task.status === "done" ? "ready" : ("done" as TaskStatus) } : task,
      ),
    )

  const changeStatus = (id: string, status: TaskStatus) =>
    setAllTasks((prev) => prev.map((task) => (task.id === id ? { ...task, status } : task)))

  const changeExecutor = (id: string, executorId: string) =>
    setAllTasks((prev) => prev.map((task) => (task.id === id ? { ...task, executorId } : task)))

  const toggleChecklistItem = (taskId: string, itemId: string) =>
    setAllTasks((prev) =>
      prev.map((task) =>
        task.id === taskId
          ? {
              ...task,
              checklist: task.checklist?.map((item) =>
                item.id === itemId ? { ...item, done: !item.done } : item,
              ),
            }
          : task,
      ),
    )

  const isBoard = view === "board"
  const isPipeline = view === "pipeline"
  const activeCount = selectActiveTasks(filtered).length

  return (
    <>
      <div className="mx-auto flex w-full max-w-[1320px] flex-col gap-6 px-3 py-6 md:px-7 md:py-8">
        <header className="flex items-start justify-between gap-4 px-2">
          <div className="flex flex-col gap-1">
            <h1 className="text-[1.375rem] leading-tight font-semibold tracking-tight">Задачи</h1>
            <p className="text-[0.8125rem] text-muted-foreground">
              <span className="tabular-nums">{activeCount}</span> активных
              {doneTasks.length > 0 ? (
                <>
                  <span aria-hidden className="mx-1.5 text-subtle/70">
                    ·
                  </span>
                  <span className="tabular-nums">{doneTasks.length}</span> закрыто
                </>
              ) : null}
            </p>
          </div>

          <button
            type="button"
            className="flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-brand px-2.5 text-[0.8125rem] font-medium text-brand-foreground transition-opacity outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring/60"
          >
            <Plus className="size-3.5" />
            <span className="hidden sm:inline">Новая задача</span>
            <span className="sr-only sm:hidden">Новая задача</span>
          </button>
        </header>

        <TasksToolbar
          query={query}
          onQueryChange={setQuery}
          view={view}
          onViewChange={setView}
          filters={filters}
          onFiltersChange={setFilters}
          filtersOpen={filtersOpen}
          onFiltersOpenChange={setFiltersOpen}
        />

        {isPipeline ? (
          <PipelineBoard tasks={filtered} selectedId={selectedId} onOpenTask={setSelectedId} />
        ) : filtered.length === 0 ? (
          <p className="rounded-xl bg-surface/60 px-4 py-10 text-center text-[0.8125rem] text-subtle">
            Ничего не найдено
          </p>
        ) : isBoard ? (
          /* Board: horizontal scroll on narrow screens, five columns on desktop. */
          <div className="-mx-4 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0 [scrollbar-width:thin]">
            <div className="grid min-w-[860px] grid-cols-5 gap-2 md:min-w-0">
              {taskStatuses.map((status) => (
                <TaskColumn
                  key={status.id}
                  label={status.label}
                  status={status.id}
                  tasks={filtered.filter((task) => task.status === status.id)}
                  selectedId={selectedId}
                  onOpen={setSelectedId}
                  draggingId={draggingId}
                  onDragStart={setDraggingId}
                  onDragEnd={() => setDraggingId(null)}
                  onDropTask={(id, next) => {
                    changeStatus(id, next)
                    setDraggingId(null)
                  }}
                />
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {dueGroups.map((group) => (
              <Section key={group.id} title={group.label} meta={`${group.items.length}`}>
                <ul className="-mx-1 flex flex-col">
                  {group.items.map((task) => (
                    <TaskRow
                      key={task.id}
                      task={task}
                      selected={selectedId === task.id}
                      onOpen={setSelectedId}
                      onToggleDone={toggleDone}
                    />
                  ))}
                </ul>
              </Section>
            ))}

            {undated.length > 0 ? (
              <Section title="Без срока" meta={`${undated.length}`}>
                <ul className="-mx-1 flex flex-col">
                  {undated.map((task) => (
                    <TaskRow
                      key={task.id}
                      task={task}
                      selected={selectedId === task.id}
                      onOpen={setSelectedId}
                      onToggleDone={toggleDone}
                    />
                  ))}
                </ul>
              </Section>
            ) : null}

            {doneTasks.length > 0 ? (
              <Section title="Закрыто" meta={`${doneTasks.length}`}>
                <ul className="-mx-1 flex flex-col">
                  {doneTasks.map((task) => (
                    <TaskRow
                      key={task.id}
                      task={task}
                      selected={selectedId === task.id}
                      onOpen={setSelectedId}
                      onToggleDone={toggleDone}
                    />
                  ))}
                </ul>
              </Section>
            ) : null}
          </div>
        )}
      </div>

      <TaskDrawer
        task={selectedTask}
        onClose={() => setSelectedId(null)}
        onToggleChecklistItem={toggleChecklistItem}
        onChangeStatus={changeStatus}
        onChangeExecutor={changeExecutor}
        pipelineSlot={selectedTask ? <TaskPipelineSection task={selectedTask} /> : null}
      />
    </>
  )
}
