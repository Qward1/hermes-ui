'use client'

import * as React from 'react'

import { Select as SelectPrimitive } from '@base-ui/react/select'
import { cva, type VariantProps } from 'class-variance-authority'
import { Check, ChevronDown } from 'lucide-react'

import { cn } from '@/lib/utils'

function Select<Value, Multiple extends boolean | undefined = false>(
  props: SelectPrimitive.Root.Props<Value, Multiple>,
) {
  return <SelectPrimitive.Root data-slot="select" {...props} />
}

const selectTriggerVariants = cva(
  "group/select-trigger flex w-full items-center justify-between gap-2 rounded-lg border border-border bg-elevated text-left font-medium text-foreground transition-colors outline-none select-none hover:border-border-strong focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40 data-[popup-open]:border-border-strong disabled:pointer-events-none disabled:opacity-50 data-[placeholder]:text-subtle [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      size: {
        sm: 'h-8 px-2.5 text-xs',
        md: 'h-9 px-3 text-sm',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  },
)

function SelectTrigger({
  className,
  size = 'md',
  children,
  placeholder,
  ...props
}: SelectPrimitive.Trigger.Props &
  VariantProps<typeof selectTriggerVariants> & { placeholder?: string }) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      className={cn(selectTriggerVariants({ size, className }))}
      {...props}
    >
      {children ?? (
        <SelectPrimitive.Value
          className="truncate"
          placeholder={<span className="text-subtle">{placeholder ?? 'Выберите'}</span>}
        />
      )}
      <SelectPrimitive.Icon
        className="text-subtle transition-transform duration-150 group-data-[popup-open]/select-trigger:rotate-180"
        render={<ChevronDown aria-hidden="true" />}
      />
    </SelectPrimitive.Trigger>
  )
}

function SelectContent({
  className,
  children,
  sideOffset = 6,
  ...props
}: SelectPrimitive.Popup.Props & { sideOffset?: number }) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Positioner
        sideOffset={sideOffset}
        alignItemWithTrigger={false}
        className="z-50 outline-none"
      >
        <SelectPrimitive.Popup
          data-slot="select-content"
          className={cn(
            'max-h-[min(22rem,var(--available-height))] min-w-[var(--anchor-width)] origin-[var(--transform-origin)] overflow-y-auto overscroll-contain rounded-lg border border-border bg-surface p-1 text-foreground shadow-lg shadow-black/25',
            'transition-[opacity,transform] duration-150 ease-out data-[ending-style]:opacity-0 data-[starting-style]:opacity-0 data-[ending-style]:scale-[0.98] data-[starting-style]:scale-[0.98]',
            className,
          )}
          {...props}
        >
          {children}
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  )
}

function SelectItem({ className, children, ...props }: SelectPrimitive.Item.Props) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(
        'flex cursor-default items-center gap-2 rounded-md py-1.5 pr-2 pl-2 text-sm outline-none select-none',
        'data-highlighted:bg-accent data-highlighted:text-accent-foreground',
        'data-selected:bg-brand-muted data-selected:text-brand',
        'data-disabled:pointer-events-none data-disabled:opacity-50',
        className,
      )}
      {...props}
    >
      <span className="flex size-4 shrink-0 items-center justify-center" aria-hidden="true">
        <SelectPrimitive.ItemIndicator>
          <Check className="size-3.5 text-brand" />
        </SelectPrimitive.ItemIndicator>
      </span>
      <SelectPrimitive.ItemText className="flex-1 truncate">{children}</SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
  )
}

function SelectGroup({ className, ...props }: SelectPrimitive.Group.Props) {
  return (
    <SelectPrimitive.Group
      data-slot="select-group"
      className={cn('py-0.5', className)}
      {...props}
    />
  )
}

function SelectLabel({ className, ...props }: SelectPrimitive.GroupLabel.Props) {
  return (
    <SelectPrimitive.GroupLabel
      data-slot="select-label"
      className={cn(
        'px-2 py-1.5 text-[0.6875rem] font-semibold tracking-wide text-subtle uppercase',
        className,
      )}
      {...props}
    />
  )
}

function SelectSeparator({ className, ...props }: SelectPrimitive.Separator.Props) {
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      className={cn('-mx-1 my-1 h-px bg-border', className)}
      {...props}
    />
  )
}

type SelectOption = {
  value: string
  label: string
  disabled?: boolean
}

type SelectOptionGroup = {
  label: string
  options: SelectOption[]
}

function isOptionGroup(entry: SelectOption | SelectOptionGroup): entry is SelectOptionGroup {
  return 'options' in entry
}

/**
 * Convenience wrapper for the common case: a labelled list of string options.
 * Resolves the trigger label from `options` via the primitive's `items` map.
 */
function SelectField({
  options,
  value,
  onValueChange,
  placeholder,
  size = 'md',
  disabled,
  id,
  name,
  className,
  contentClassName,
  'aria-label': ariaLabel,
  ...props
}: {
  options: ReadonlyArray<SelectOption | SelectOptionGroup>
  value: string
  onValueChange: (value: string) => void
  placeholder?: string
  size?: 'sm' | 'md'
  disabled?: boolean
  id?: string
  name?: string
  className?: string
  contentClassName?: string
  'aria-label'?: string
} & Omit<
  SelectPrimitive.Root.Props<string>,
  'value' | 'onValueChange' | 'items' | 'children' | 'disabled' | 'name'
>) {
  const flat = React.useMemo(
    () => options.flatMap((entry) => (isOptionGroup(entry) ? entry.options : [entry])),
    [options],
  )

  const items = React.useMemo(
    () => Object.fromEntries(flat.map((option) => [option.value, option.label])),
    [flat],
  )

  return (
    <Select
      items={items}
      value={value}
      onValueChange={(next) => onValueChange((next ?? '') as string)}
      disabled={disabled}
      name={name}
      {...props}
    >
      <SelectTrigger
        id={id}
        size={size}
        placeholder={placeholder}
        className={className}
        aria-label={ariaLabel}
      />
      <SelectContent className={contentClassName}>
        {options.map((entry, index) =>
          isOptionGroup(entry) ? (
            <SelectGroup key={entry.label}>
              {index > 0 ? <SelectSeparator /> : null}
              <SelectLabel>{entry.label}</SelectLabel>
              {entry.options.map((option) => (
                <SelectItem key={option.value} value={option.value} disabled={option.disabled}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectGroup>
          ) : (
            <SelectItem key={entry.value} value={entry.value} disabled={entry.disabled}>
              {entry.label}
            </SelectItem>
          ),
        )}
      </SelectContent>
    </Select>
  )
}

export {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectGroup,
  SelectLabel,
  SelectSeparator,
  SelectField,
  selectTriggerVariants,
}
export type { SelectOption, SelectOptionGroup }
