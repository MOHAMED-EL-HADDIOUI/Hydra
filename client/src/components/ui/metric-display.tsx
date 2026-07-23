import { type ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

interface MetricDisplayProps {
  label: string
  value: string | number
  change?: {
    value: number
    label?: string
  }
  icon?: ReactNode
  variant?: 'default' | 'compact'
  className?: string
}

export function MetricDisplay({
  label,
  value,
  change,
  icon,
  variant = 'default',
  className,
}: MetricDisplayProps) {
  const isPositive = change && change.value > 0
  const isNegative = change && change.value < 0
  const isNeutral = change && change.value === 0

  return (
    <div className={cn('space-y-1', variant === 'compact' ? 'space-y-0.5' : 'space-y-2', className)}>
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground font-medium">{label}</p>
        {icon && <div className="text-muted-foreground">{icon}</div>}
      </div>
      
      <div className="flex items-baseline justify-between">
        <p className={cn(
          'font-bold tracking-tight',
          variant === 'compact' ? 'text-2xl' : 'text-3xl'
        )}>
          {value}
        </p>
        
        {change !== undefined && (
          <div className="flex items-center gap-1 text-sm">
            {isPositive && <TrendingUp className="size-3.5 text-emerald-500" />}
            {isNegative && <TrendingDown className="size-3.5 text-red-500" />}
            {isNeutral && <Minus className="size-3.5 text-muted-foreground" />}
            <span
              className={cn(
                'font-semibold',
                isPositive && 'text-emerald-500',
                isNegative && 'text-red-500',
                isNeutral && 'text-muted-foreground'
              )}
            >
              {change.value > 0 ? '+' : ''}
              {change.value}%
            </span>
            {change.label && (
              <span className="text-muted-foreground text-xs">{change.label}</span>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
