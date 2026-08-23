import { PageContainer } from "@/components/ui/section"
import { TodayHeader } from "@/components/today/today-header"
import { AttentionSection } from "@/components/today/attention-section"
import { TasksToday } from "@/components/today/tasks-today"
import { ActiveAgentWork } from "@/components/work/active-agent-work"
import { activeWork } from "@/lib/mock-data"
import { RemindersList } from "@/components/today/reminders-list"
import { RecentActivity } from "@/components/today/recent-activity"

export function TodayPage() {
  return (
    <PageContainer>
      <div className="px-3">
        <TodayHeader />
      </div>

      <div className="mt-2 grid grid-cols-1 gap-9 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-10 xl:gap-12">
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
    </PageContainer>
  )
}
