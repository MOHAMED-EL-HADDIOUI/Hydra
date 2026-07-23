import { type ReactNode } from 'react'
import { type LucideIcon } from 'lucide-react'
import { GlassCard } from './glass-card'
import { Button } from './button'
import { cn } from '@/lib/utils'

interface EnhancedEmptyStateProps {
  icon?: LucideIcon
  title: string
  description: string
  action?: {
    label: string
    onClick: () => void
    icon?: LucideIcon
  }
  secondaryAction?: {
    label: string
    onClick: () => void
  }
  variant?: 'default' | 'compact'
  className?: string
  children?: ReactNode
}

export function EnhancedEmptyState({
  icon: Icon,
  title,
  description,
  action,
  secondaryAction,
  variant = 'default',
  className,
  children,
}: EnhancedEmptyStateProps) {
  return (
    <GlassCard
      variant="gradient"
      rounded="lg"
      className={cn(
        'relative overflow-hidden',
        variant === 'default' ? 'py-16' : 'py-8',
        className
      )}
    >
      {/* Decorative background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-purple-500/5 opacity-50" />
      
      <div className="relative max-w-md mx-auto text-center space-y-6">
        {/* Icon */}
        {Icon && (
          <div className="inline-flex items-center justify-center">
            <div className="relative">
              {/* Pulsing background */}
              <div className="absolute inset-0 rounded-full bg-primary/20 blur-2xl animate-pulse" />
              {/* Icon container */}
              <div className={cn(
                'relative rounded-2xl bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center backdrop-blur-sm border border-primary/20',
                variant === 'default' ? 'size-20' : 'size-16'
              )}>
                <Icon className={cn(
                  'text-primary',
                  variant === 'default' ? 'size-10' : 'size-8'
                )} />
              </div>
            </div>
          </div>
        )}

        {/* Content */}
        <div className="space-y-2">
          <h3 className={cn(
            'font-bold tracking-tight',
            variant === 'default' ? 'text-2xl' : 'text-xl'
          )}>
            {title}
          </h3>
          <p className="text-muted-foreground leading-relaxed max-w-sm mx-auto">
            {description}
          </p>
        </div>

        {/* Actions */}
        {(action || secondaryAction || children) && (
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {action && (
              <Button
                size={variant === 'default' ? 'lg' : 'default'}
                onClick={action.onClick}
                className="rounded-xl shadow-lg shadow-primary/20"
              >
                {action.icon && <action.icon className="size-4" />}
                {action.label}
              </Button>
            )}
            {secondaryAction && (
              <Button
                variant="outline"
                size={variant === 'default' ? 'lg' : 'default'}
                onClick={secondaryAction.onClick}
                className="rounded-xl backdrop-blur-sm"
              >
                {secondaryAction.label}
              </Button>
            )}
            {children}
          </div>
        )}
      </div>
    </GlassCard>
  )
}
