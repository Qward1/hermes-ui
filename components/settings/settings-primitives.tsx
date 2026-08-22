"use client"

import Link from "next/link"
import { ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"

/** One setting per row: label, optional explanation, control on the right. */
export function SettingRow({
  label,
  hint,
  control,
  stacked,
}: {
  label: string
  hint?: string
  control?: React.ReactNode
  /** Segmented controls stack under the label on mobile, sit inline on desktop. */
  stacked?: boolean
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 py-3.5",
        stacked ? "sm:flex-row sm:items-start sm:justify-between" : "sm:flex-row sm:items-center sm:justify-between",
      )}
    >
      <div className="min-w-0 flex-1">
        <p className="text-[0.8125rem] text-foreground">{label}</p>
        {hint ? <p className="mt-1 text-[0.75rem] leading-relaxed text-muted-foreground">{hint}</p> : null}
      </div>
      {control ? <div className="shrink-0 sm:w-auto">{control}</div> : null}
    </div>
  )
}

/** Read-only informational value — used where changing it would be unsafe. */
export function SettingValue({ children }: { children: React.ReactNode }) {
  return <span className="text-[0.8125rem] text-muted-foreground">{children}</span>
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
  className,
}: {
  value: T
  options: { id: T; label: string; disabled?: boolean }[]
  onChange: (value: T) => void
  label: string
  className?: string
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn("flex w-full gap-0.5 rounded-lg bg-elevated/70 p-0.5 sm:w-auto", className)}
    >
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          role="radio"
          aria-checked={value === option.id}
          disabled={option.disabled}
          onClick={() => onChange(option.id)}
          className={cn(
            "flex-1 rounded-md px-2.5 py-1.5 text-[0.75rem] whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60 sm:flex-none",
            value === option.id
              ? "bg-accent font-medium text-foreground"
              : option.disabled
                ? "text-subtle/60"
                : "text-muted-foreground hover:text-foreground",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

export function SettingSelect({
  value,
  options,
  onChange,
  label,
}: {
  value: string
  options: { id: string; label: string }[]
  onChange: (value: string) => void
  label: string
}) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="h-8 w-full rounded-lg bg-elevated/70 px-2.5 text-[0.75rem] text-foreground transition-colors outline-none hover:bg-elevated focus-visible:ring-2 focus-visible:ring-ring/60 sm:w-auto"
    >
      {options.map((option) => (
        <option key={option.id} value={option.id}>
          {option.label}
        </option>
      ))}
    </select>
  )
}

export function SettingToggle({
  checked,
  onChange,
  label,
  onLabel = "Включено",
  offLabel = "Выключено",
}: {
  checked: boolean
  onChange: (checked: boolean) => void
  label: string
  onLabel?: string
  offLabel?: string
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
    >
      <span className="text-[0.75rem] text-muted-foreground">{checked ? onLabel : offLabel}</span>
      <span
        className={cn(
          "relative h-4.5 w-8 shrink-0 rounded-full transition-colors",
          checked ? "bg-brand" : "bg-elevated",
        )}
        aria-hidden
      >
        <span
          className={cn(
            "absolute top-0.5 size-3.5 rounded-full transition-all",
            checked ? "left-4 bg-brand-foreground" : "left-0.5 bg-subtle",
          )}
        />
      </span>
    </button>
  )
}

/** Section shell inside Settings. */
export function SettingsSection({
  id,
  title,
  description,
  children,
}: {
  id: string
  title: string
  description?: string
  children: React.ReactNode
}) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="flex flex-col gap-1 scroll-mt-4">
      <h2 id={`${id}-heading`} className="text-[0.9375rem] font-semibold tracking-tight">
        {title}
      </h2>
      {description ? <p className="text-[0.75rem] leading-relaxed text-muted-foreground">{description}</p> : null}
      <div className="mt-2 flex flex-col divide-y divide-border/60">{children}</div>
    </section>
  )
}

/** Link out to a real page instead of duplicating its editor here. */
export function SettingsLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="group mt-3 flex items-center justify-between gap-3 rounded-lg bg-elevated/60 px-3 py-2.5 transition-colors outline-none hover:bg-elevated focus-visible:ring-2 focus-visible:ring-ring/60"
    >
      <span className="text-[0.8125rem] text-muted-foreground group-hover:text-foreground">{label}</span>
      <ChevronRight className="size-3.5 shrink-0 text-subtle" aria-hidden />
    </Link>
  )
}

/** Fixed safety policy — stated, never toggleable. */
export function PolicyNote({ title, body }: { title: string; body: string }) {
  return (
    <div className="mt-3 flex flex-col gap-1 rounded-lg bg-elevated/60 p-3">
      <p className="text-[0.75rem] text-foreground">{title}</p>
      <p className="text-[0.75rem] leading-relaxed text-muted-foreground">{body}</p>
    </div>
  )
}
