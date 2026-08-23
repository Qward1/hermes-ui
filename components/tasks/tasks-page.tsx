"use client"

import { useMemo, useState } from "react"
import { Plus } from "lucide-react"
import { PageAction, PageContainer, PageHeader, RowList, Section } from "@/components/ui/section"
import { TaskRow } from "@/components/tasks/task-row"
import { TaskColumn } from "@/components/tasks/task-column"
import { TaskDrawer } from "@/components/tasks/task-drawer"
import { CreateTaskSheet } from "@/components/tasks/create-task-sheet"
import { useTasks } from "@/components/tasks/tasks-store"
import { TasksToolbar, emptyFilters, type TaskFilters, type TaskView } from "@/components/tasks/tasks-toolbar"
import { PipelineBoard } from "@/components/tasks/pipeline/pipeline-board"
import { PipelineProvider } from "@/components/tasks/pipeline/pipeline-store"
import { TaskPipelineSection } from "@/components/tasks/pipeline/task-pipeline-section"
import {
  taskStatuses,
  dueBuckets,
  selectActiveTasks,
  selectClosedTasks,
  type Task,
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
  const { tasks: allTasks, toggleDone, changeStatus, changeExecutor, toggleChecklistItem, addChecklistItem } = useTasks()
  const [view, setView] = useState<TaskView>("list")
  const [query, setQuery] = useState("")
  const [filters, setFilters] = useState<TaskFilters>(emptyFilters)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(() => linkedTaskId ?? null)
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const [createOpen, setCreateOpen] = useState(false)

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

  const isBoard = view === "board"
  const isPipeline = view === "pipeline"
  const activeCount = selectActiveTasks(filtered).length

  return (
    <>
      <PageContainer>
        <PageHeader
          title="Задачи"
          meta={
            <>
              <span className="tabular-nums">{activeCount}</span> активных
              {doneTasks.length > 0 ? (
                <>
                  <span aria-hidden className="mx-1.5 text-subtle/70">
                    ·
                  </span>
                  <span className="tabular-nums">{doneTasks.length}</span> закрыто
                </>
              ) : null}
            </>
          }
          actions={
            <PageAction
              variant="brand"
              icon={<Plus />}
              label="Новая задача"
              onClick={() => setCreateOpen(true)}
            />
          }
        />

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
          <div className="-mx-3 overflow-x-auto px-3 pb-1 md:mx-0 md:px-0 [scrollbar-width:thin]">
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
                <RowList>
                  {group.items.map((task) => (
                    <TaskRow
                      key={task.id}
                      task={task}
                      selected={selectedId === task.id}
                      onOpen={setSelectedId}
                      onToggleDone={toggleDone}
                    />
                  ))}
                </RowList>
              </Section>
            ))}

            {undated.length > 0 ? (
              <Section title="Без срока" meta={`${undated.length}`}>
                <RowList>
                  {undated.map((task) => (
                    <TaskRow
                      key={task.id}
                      task={task}
                      selected={selectedId === task.id}
                      onOpen={setSelectedId}
                      onToggleDone={toggleDone}
                    />
                  ))}
                </RowList>
              </Section>
            ) : null}

            {doneTasks.length > 0 ? (
              <Section title="Закрыто" meta={`${doneTasks.length}`}>
                <RowList>
                  {doneTasks.map((task) => (
                    <TaskRow
                      key={task.id}
                      task={task}
                      selected={selectedId === task.id}
                      onOpen={setSelectedId}
                      onToggleDone={toggleDone}
                    />
                  ))}
                </RowList>
              </Section>
            ) : null}
          </div>
        )}
      </PageContainer>

      <TaskDrawer
        task={selectedTask}
        onClose={() => setSelectedId(null)}
        onToggleChecklistItem={toggleChecklistItem}
        onChangeStatus={changeStatus}
        onChangeExecutor={changeExecutor}
        onAddChecklistItem={addChecklistItem}
        pipelineSlot={selectedTask ? <TaskPipelineSection task={selectedTask} /> : null}
      />
      <CreateTaskSheet
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={setSelectedId}
      />
    </>
  )
}
