import { type LucideIcon } from 'lucide-react'
import { GlassCard } from './glass-card'
import { cn } from '@/lib/utils'

interface StatCardProps {
  title: string
  value: string | number
  description?: string
  icon?: LucideIcon
  trend?: {
    value: number
    label: string
  }
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger'
  className?: string
}

export function StatCard({
  title,
  value,
  description,
  icon: Icon,
  trend,
  variant = 'default',
  className,
}: StatCardProps) {
  const variantClasses = {
    default: 'from-background/40 to-background/20',
    primary: 'from-indigo-500/10 to-purple-500/10 border-indigo-500/30',
    success: 'from-green-500/10 to-emerald-500/10 border-green-500/30',
    warning: 'from-amber-500/10 to-orange-500/10 border-amber-500/30',
    danger: 'from-red-500/10 to-pink-500/10 border-red-500/30',
  }

  const iconClasses = {
    default: 'text-muted-foreground',
    primary: 'text-indigo-400',
    success: 'text-green-400',
    warning: 'text-amber-400',
    danger: 'text-red-400',
  }

  return (
    <GlassCard
      variant="gradient"
      hover
      glow
      className={cn(
        'relative overflow-hidden',
        'bg-gradient-to-br',
        variantClasses[variant],
        className
      )}
    >
      {/* Decorative gradient orb */}
      <div 
        className={cn(
          'absolute -right-8 -top-8 size-32 rounded-full blur-3xl opacity-20',
          variant === 'primary' && 'bg-indigo-500',
          variant === 'success' && 'bg-green-500',
          variant === 'warning' && 'bg-amber-500',
          variant === 'danger' && 'bg-red-500',
          variant === 'default' && 'bg-primary'
        )}
      />

      <div className="relative">
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="text-sm font-medium text-muted-foreground mb-1">{title}</p>
            <h3 className="text-3xl font-bold tracking-tight">{value}</h3>
          </div>
          {Icon && (
            <div className={cn('p-3 rounded-xl bg-background/50', iconClasses[variant])}>
              <Icon className="size-6" />
            </div>
          )}
        </div>

        {description && (
          <p className="text-sm text-muted-foreground mb-2">{description}</p>
        )}

        {trend && (
          <div className="flex items-center gap-1.5 text-sm">
            <span
              className={cn(
                'font-semibold',
                trend.value > 0 ? 'text-green-500' : trend.value < 0 ? 'text-red-500' : 'text-muted-foreground'
              )}
            >
              {trend.value > 0 ? '+' : ''}
              {trend.value}%
            </span>
            <span className="text-muted-foreground">{trend.label}</span>
          </div>
        )}
      </div>
    </GlassCard>
  )
}
