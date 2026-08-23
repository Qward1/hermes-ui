import type { LucideIcon } from "lucide-react"
import { CircleAlert, Inbox, LoaderCircle, WifiOff } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type DataStateProps = {
  title: string
  description?: string
  icon: LucideIcon
  actionLabel?: string
  onAction?: () => void
  className?: string
  busy?: boolean
}

function DataState({ title, description, icon: Icon, actionLabel, onAction, className, busy }: DataStateProps) {
  return (
    <div
      className={cn("flex min-h-48 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-surface px-6 py-10 text-center", className)}
      role={busy ? "status" : undefined}
      aria-live={busy ? "polite" : undefined}
    >
      <Icon className={cn("size-5 text-muted-foreground", busy && "animate-spin")} aria-hidden="true" />
      <div className="flex max-w-md flex-col gap-1">
        <h2 className="text-sm font-medium text-foreground text-balance">{title}</h2>
        {description ? <p className="text-sm leading-relaxed text-muted-foreground text-pretty">{description}</p> : null}
      </div>
      {actionLabel && onAction ? (
        <Button variant="outline" size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      ) : null}
    </div>
  )
}

export function LoadingDataState({ title = "Загрузка данных", description, className }: Partial<Pick<DataStateProps, "title" | "description" | "className">>) {
  return <DataState title={title} description={description} icon={LoaderCircle} className={className} busy />
}

export function EmptyDataState(props: Omit<DataStateProps, "icon" | "busy">) {
  return <DataState {...props} icon={Inbox} />
}

export function ErrorDataState(props: Omit<DataStateProps, "icon" | "busy">) {
  return <DataState {...props} icon={CircleAlert} />
}

export function UnavailableDataState(props: Omit<DataStateProps, "icon" | "busy">) {
  return <DataState {...props} icon={WifiOff} />
}
