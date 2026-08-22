import { Section } from "@/components/ui/section"
import type { Decision } from "@/lib/projects-data"

/** Each item will later link into Hermes memory. */
export function ProjectDecisions({ decisions }: { decisions: Decision[] }) {
  if (decisions.length === 0) return null

  return (
    <Section title="Последние решения">
      <ul className="flex flex-col">
        {decisions.map((decision) => (
          <li key={decision.id}>
            <button
              type="button"
              className="w-full rounded-lg px-3 py-2 text-left transition-colors outline-none hover:bg-elevated/60 focus-visible:ring-2 focus-visible:ring-ring/60"
            >
              <span className="block text-[0.8125rem] leading-snug text-foreground">{decision.title}</span>
              <span className="mt-0.5 block text-[0.6875rem] text-subtle">{decision.when}</span>
            </button>
          </li>
        ))}
      </ul>
    </Section>
  )
}
