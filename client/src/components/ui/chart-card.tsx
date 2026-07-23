import { type ReactNode } from 'react'
import { GlassCard } from './glass-card'
import { cn } from '@/lib/utils'

interface ChartCardProps {
  title: string
  description?: string
  value?: string | number
  change?: {
    value: number
    label?: string
  }
  children: ReactNode
  actions?: ReactNode
  className?: string
}

export function ChartCard({
  title,
  description,
  value,
  change,
  children,
  actions,
  className,
}: ChartCardProps) {
  const isPositive = change && change.value > 0
  const isNegative = change && change.value < 0

  return (
    <GlassCard
      variant="elevated"
      rounded="lg"
      className={cn('space-y-4', className)}
    >
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="space-y-1 flex-1">
          <div className="flex items-center gap-3">
            <h3 className="font-semibold text-lg">{title}</h3>
            {value !== undefined && (
              <span className="text-2xl font-bold tabular-nums text-primary">
                {value}
              </span>
            )}
          </div>
          {description && (
            <p className="text-sm text-muted-foreground">{description}</p>
          )}
          {change !== undefined && (
            <div className="flex items-center gap-1.5 text-sm">
              <span
                className={cn(
                  'font-semibold',
                  isPositive && 'text-emerald-500',
                  isNegative && 'text-red-500',
                  !isPositive && !isNegative && 'text-muted-foreground'
                )}
              >
                {change.value > 0 ? '+' : ''}
                {change.value}%
              </span>
              {change.label && (
                <span className="text-muted-foreground">{change.label}</span>
              )}
            </div>
          )}
        </div>

        {actions && (
          <div className="flex items-center gap-2">
            {actions}
          </div>
        )}
      </div>

      {/* Chart Content */}
      <div className="rounded-xl bg-background/40 backdrop-blur-sm p-4 border border-border/50">
        {children}
      </div>
    </GlassCard>
  )
}
