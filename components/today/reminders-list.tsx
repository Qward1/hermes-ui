import { RowList, Section } from "@/components/ui/section"
import { todayReminders } from "@/lib/automations-data"
import { cn } from "@/lib/utils"

export function RemindersList() {
  return (
    <Section title="Напоминания">
      <RowList className="gap-0.5">
        {todayReminders.map((reminder) => (
          <li
            key={reminder.id}
            className="flex items-baseline gap-3 rounded-lg px-4 py-2 transition-colors hover:bg-surface/80"
          >
            <span
              className={cn(
                "w-12 shrink-0 text-[0.6875rem] tabular-nums",
                reminder.soon ? "font-medium text-brand" : "text-subtle",
              )}
            >
              {reminder.label}
            </span>
            <span className="min-w-0 flex-1 truncate text-[0.8125rem] text-foreground">{reminder.title}</span>
          </li>
        ))}
      </RowList>
    </Section>
  )
}
