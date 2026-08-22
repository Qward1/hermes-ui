"use client"

import { useState } from "react"
import { Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { agentNameById, type SkillProposal } from "@/lib/skills-data"

/**
 * Hermes noticed repeated work and offers to save it as a skill. Nothing is
 * created until the user confirms — this card is a proposal, not a record.
 */
export function SkillProposalCard({
  proposal,
  onAccept,
  onDismiss,
}: {
  proposal: SkillProposal
  onAccept: () => void
  onDismiss: () => void
}) {
  const [expanded, setExpanded] = useState(false)

  return (
    <article className="flex flex-col gap-3 rounded-xl border border-brand/25 bg-brand-muted/25 p-3.5">
      <div className="flex items-start gap-2.5">
        <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-lg bg-brand-muted text-brand">
          <Sparkles className="size-3.5" />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p className="text-[0.6875rem] text-brand">Hermes предлагает создать навык</p>
          <h3 className="text-[0.875rem] leading-snug font-semibold text-pretty text-foreground">
            {proposal.name}
          </h3>
          <p className="text-[0.75rem] leading-relaxed text-muted-foreground">
            {proposal.reason} Сохранить его как переиспользуемый навык?
          </p>
        </div>
      </div>

      {expanded ? (
        <div className="flex flex-col gap-3 rounded-lg bg-surface/60 px-3 py-2.5">
          <div className="flex flex-col gap-1">
            <p className="text-[0.6875rem] text-subtle">Когда использовать</p>
            <p className="text-[0.75rem] leading-relaxed text-muted-foreground">{proposal.whenToUse}</p>
          </div>

          <div className="flex flex-col gap-1.5">
            <p className="text-[0.6875rem] text-subtle">Что делает</p>
            <ol className="flex flex-col gap-1">
              {proposal.steps.map((step, index) => (
                <li key={step} className="flex items-baseline gap-2 text-[0.75rem] text-muted-foreground">
                  <span className="w-3 shrink-0 text-subtle tabular-nums">{index + 1}</span>
                  <span className="min-w-0">{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="flex flex-col gap-1">
            <p className="text-[0.6875rem] text-subtle">Агенты и инструменты</p>
            <p className="text-[0.75rem] text-muted-foreground">
              {proposal.agentIds.map((id) => agentNameById(id)).join(", ")}
              {proposal.tools.length ? ` · ${proposal.tools.join(" · ")}` : ""}
            </p>
          </div>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setExpanded((value) => !value)}
          className="min-w-24 flex-1 sm:flex-none"
        >
          {expanded ? "Свернуть" : "Посмотреть"}
        </Button>
        <Button size="sm" onClick={onAccept} className="min-w-20 flex-1 sm:flex-none">
          Создать
        </Button>
        <Button variant="ghost" size="sm" onClick={onDismiss} className="min-w-24 flex-1 sm:flex-none">
          Отклонить
        </Button>
      </div>
    </article>
  )
}
