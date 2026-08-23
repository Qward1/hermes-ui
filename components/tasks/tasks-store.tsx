"use client"

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react"
import { services } from "@/data/services"
import {
  type ChecklistItem,
  type Task,
  type TaskStatus,
} from "@/lib/tasks-data"
import type { Priority } from "@/lib/mock-data"

/**
 * Single source of truth for tasks across Сегодня, Задачи and project views.
 * Mirrors the Agents/Models/Skills provider pattern already used in the app.
 */

export type NewTaskInput = {
  title: string
  description?: string
  projectSlug: string
  status: TaskStatus
  priority: Priority
  executorId: string
  dueBucket?: "overdue" | "today" | "week" | "later"
}

type TasksContextValue = {
  tasks: Task[]
  getTask: (id: string) => Task | undefined
  createTask: (input: NewTaskInput) => Task
  toggleDone: (id: string) => void
  changeStatus: (id: string, status: TaskStatus) => void
  changeExecutor: (id: string, executorId: string) => void
  changePriority: (id: string, priority: Priority) => void
  toggleChecklistItem: (taskId: string, itemId: string) => void
  addChecklistItem: (taskId: string, title: string) => void
}

const TasksContext = createContext<TasksContextValue | null>(null)

/** Labels for a freshly created task; kept relative like the rest of the mock data. */
const dueLabels: Record<NonNullable<NewTaskInput["dueBucket"]>, string> = {
  overdue: "Просрочено",
  today: "Сегодня",
  week: "На этой неделе",
  later: "Позже",
}

export function TasksProvider({ children }: { children: ReactNode }) {
  const initialTasks = services.tasks.list()
  const [tasks, setTasks] = useState<Task[]>(initialTasks)

  const updateTask = useCallback((id: string, patch: (task: Task) => Task) => {
    setTasks((prev) => prev.map((task) => (task.id === id ? patch(task) : task)))
  }, [])

  const getTask = useCallback((id: string) => tasks.find((task) => task.id === id), [tasks])

  const createTask = useCallback((input: NewTaskInput) => {
    const project = initialTasks.find((task) => task.projectSlug === input.projectSlug)
    const task: Task = {
      id: `t-${Math.random().toString(36).slice(2, 8)}`,
      title: input.title,
      description: input.description,
      projectSlug: input.projectSlug,
      projectName: project?.projectName ?? input.projectSlug,
      status: input.status,
      priority: input.priority,
      executorId: input.executorId,
      due: input.dueBucket ? { label: dueLabels[input.dueBucket], bucket: input.dueBucket } : undefined,
      activity: [{ id: `a-${Date.now()}`, at: "Только что", text: "Задача создана" }],
      createdAt: "Только что",
      updatedAt: "Только что",
    }
    setTasks((prev) => [task, ...prev])
    return task
  }, [])

  const toggleDone = useCallback(
    (id: string) =>
      updateTask(id, (task) => ({
        ...task,
        status: task.status === "done" ? "ready" : "done",
        updatedAt: "Только что",
      })),
    [updateTask],
  )

  const changeStatus = useCallback(
    (id: string, status: TaskStatus) =>
      updateTask(id, (task) => (task.status === status ? task : { ...task, status, updatedAt: "Только что" })),
    [updateTask],
  )

  const changeExecutor = useCallback(
    (id: string, executorId: string) =>
      updateTask(id, (task) => ({ ...task, executorId, updatedAt: "Только что" })),
    [updateTask],
  )

  const changePriority = useCallback(
    (id: string, priority: Priority) =>
      updateTask(id, (task) => ({ ...task, priority, updatedAt: "Только что" })),
    [updateTask],
  )

  const toggleChecklistItem = useCallback(
    (taskId: string, itemId: string) =>
      updateTask(taskId, (task) => ({
        ...task,
        checklist: task.checklist?.map((item) => (item.id === itemId ? { ...item, done: !item.done } : item)),
        updatedAt: "Только что",
      })),
    [updateTask],
  )

  const addChecklistItem = useCallback(
    (taskId: string, title: string) =>
      updateTask(taskId, (task) => {
        const item: ChecklistItem = { id: `c-${Math.random().toString(36).slice(2, 8)}`, title, done: false }
        return { ...task, checklist: [...(task.checklist ?? []), item], updatedAt: "Только что" }
      }),
    [updateTask],
  )

  const value = useMemo(
    () => ({
      tasks,
      getTask,
      createTask,
      toggleDone,
      changeStatus,
      changeExecutor,
      changePriority,
      toggleChecklistItem,
      addChecklistItem,
    }),
    [
      tasks,
      getTask,
      createTask,
      toggleDone,
      changeStatus,
      changeExecutor,
      changePriority,
      toggleChecklistItem,
      addChecklistItem,
    ],
  )

  return <TasksContext.Provider value={value}>{children}</TasksContext.Provider>
}

export function useTasks() {
  const context = useContext(TasksContext)
  if (!context) throw new Error("useTasks must be used within TasksProvider")
  return context
}
