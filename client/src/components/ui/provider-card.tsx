import { type ReactNode } from 'react'
import { type LucideIcon } from 'lucide-react'
import { GlassCard } from './glass-card'
import { AnimatedBadge } from './animated-badge'
import { cn } from '@/lib/utils'

interface ProviderCardProps {
  title: string
  description?: string
  icon?: LucideIcon
  status?: 'healthy' | 'rate_limited' | 'invalid' | 'error' | 'unknown'
  statusLabel?: string
  enabled?: boolean
  children?: ReactNode
  actions?: ReactNode
  stats?: Array<{ label: string; value: string | number }>
  className?: string
  onClick?: () => void
}

const statusConfig = {
  healthy: { variant: 'success' as const, label: 'Healthy', pulse: true },
  rate_limited: { variant: 'warning' as const, label: 'Rate Limited', pulse: false },
  invalid: { variant: 'danger' as const, label: 'Invalid', pulse: false },
  error: { variant: 'danger' as const, label: 'Error', pulse: false },
  unknown: { variant: 'default' as const, label: 'Unknown', pulse: false },
}

export function ProviderCard({
  title,
  description,
  icon: Icon,
  status,
  statusLabel,
  enabled = true,
  children,
  actions,
  stats,
  className,
  onClick,
}: ProviderCardProps) {
  const statusInfo = status ? statusConfig[status] : null

  return (
    <GlassCard
      variant="elevated"
      rounded="lg"
      hover={!!onClick}
      glow={!!onClick}
      className={cn(
        'group relative overflow-hidden transition-all',
        !enabled && 'opacity-60',
        onClick && 'cursor-pointer',
        className
      )}
      onClick={onClick}
    >
      {/* Decorative gradient */}
      <div className="absolute -right-16 -top-16 size-48 rounded-full bg-gradient-to-br from-primary/10 to-transparent blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

      <div className="relative">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-start gap-3 flex-1 min-w-0">
            {Icon && (
              <div className="size-12 rounded-xl bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center flex-shrink-0 transition-all group-hover:scale-110 group-hover:rotate-3">
                <Icon className="size-6 text-primary" />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-lg mb-1 truncate">{title}</h3>
              {description && (
                <p className="text-sm text-muted-foreground line-clamp-2">{description}</p>
              )}
            </div>
          </div>

          {statusInfo && (
            <AnimatedBadge 
              variant={statusInfo.variant} 
              pulse={statusInfo.pulse}
              className="flex-shrink-0"
            >
              {statusLabel || statusInfo.label}
            </AnimatedBadge>
          )}
        </div>

        {/* Stats */}
        {stats && stats.length > 0 && (
          <div className="grid grid-cols-2 gap-4 py-4 border-t border-border/50">
            {stats.map((stat, i) => (
              <div key={i} className="space-y-1">
                <p className="text-xs text-muted-foreground uppercase tracking-wider">
                  {stat.label}
                </p>
                <p className="text-lg font-bold tabular-nums">{stat.value}</p>
              </div>
            ))}
          </div>
        )}

        {/* Content */}
        {children && (
          <div className="mt-4">
            {children}
          </div>
        )}

        {/* Actions */}
        {actions && (
          <div className="flex items-center gap-2 mt-4 pt-4 border-t border-border/50">
            {actions}
          </div>
        )}
      </div>
    </GlassCard>
  )
}
