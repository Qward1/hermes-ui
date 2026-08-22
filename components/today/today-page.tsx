import { TodayHeader } from "@/components/today/today-header"
import { AttentionSection } from "@/components/today/attention-section"
import { TasksToday } from "@/components/today/tasks-today"
import { ActiveAgentWork } from "@/components/work/active-agent-work"
import { activeWork } from "@/lib/mock-data"
import { RemindersList } from "@/components/today/reminders-list"
import { RecentActivity } from "@/components/today/recent-activity"

export function TodayPage() {
  return (
    <div className="mx-auto w-full max-w-[1320px] px-3 py-6 md:px-7 md:py-8">
      <div className="px-2">
        <TodayHeader />
      </div>

      <div className="mt-8 grid grid-cols-1 gap-9 lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-10 xl:gap-12">
        <div className="flex min-w-0 flex-col gap-8">
          <AttentionSection />
          <TasksToday />
          <ActiveAgentWork items={activeWork} />
        </div>

        {/* Right rail: reminders first, then activity — pushed down so it reads as an aside. */}
        <div className="flex min-w-0 flex-col gap-10">
          <RemindersList />
          <RecentActivity />
        </div>
      </div>
    </div>
  )
}
