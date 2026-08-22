import { Section } from "@/components/ui/section"
import { recentActivity } from "@/lib/mock-data"

/** Deliberately the quietest block on the page: no icons, no fills, low contrast. */
export function RecentActivity() {
  return (
    <Section
      quiet
      title="Последние события"
      action={
        <button
          type="button"
          className="text-xs text-subtle transition-colors hover:text-foreground"
        >
          Всё
        </button>
      }
    >
      <ul className="flex flex-col">
        {recentActivity.map((event) => (
          <li key={event.id} className="flex items-baseline gap-3 px-3 py-1.5">
            <span className="w-12 shrink-0 text-[0.6875rem] text-subtle/70 tabular-nums">{event.at}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs leading-snug text-muted-foreground">
                {event.title}
              </span>
              <span className="block text-[0.6875rem] text-subtle/70">{event.project}</span>
            </span>
          </li>
        ))}
      </ul>
    </Section>
  )
}
