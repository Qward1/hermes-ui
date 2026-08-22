import type * as React from "react"
import { activeWork, attentionItems, todayTasks } from "@/lib/mock-data"
import { todayReminders } from "@/lib/automations-data"

/**
 * One inline fact: emphasised count + quiet noun. Facts are separated by space
 * alone, so wrapping never leaves a dangling separator on a narrow screen.
 */
function Fact({ children }: { children: React.ReactNode }) {
  return <span className="whitespace-nowrap text-muted-foreground">{children}</span>
}

function Count({ children }: { children: React.ReactNode }) {
  return <span className="font-medium text-foreground tabular-nums">{children}</span>
}

export function TodayHeader() {
  const openTasks = todayTasks.filter((task) => task.state !== "done").length
  const overdue = attentionItems.filter((item) => item.overdue).length
  const nextReminder = todayReminders[0]

  return (
    <header className="flex flex-col gap-2">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h1 className="text-[1.375rem] leading-tight font-semibold tracking-tight text-balance">Доброе утро</h1>
        <p className="text-[0.8125rem] text-subtle">суббота, 22 августа</p>
      </div>

      <p className="flex flex-wrap items-baseline gap-x-5 gap-y-1 text-[0.8125rem] leading-relaxed">
        <Fact>
          <Count>{openTasks}</Count> задачи на сегодня
        </Fact>
        <Fact>
          <Count>{activeWork.length}</Count> агента в работе
        </Fact>
        <Fact>
          напоминание в <Count>{nextReminder.label}</Count>
        </Fact>
        {overdue > 0 ? (
          <span className="whitespace-nowrap font-medium text-danger">{overdue} просрочено</span>
        ) : null}
      </p>
    </header>
  )
}
