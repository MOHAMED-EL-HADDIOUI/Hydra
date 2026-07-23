import { type ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface AnimatedBadgeProps {
  children: ReactNode
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info'
  pulse?: boolean
  className?: string
}

export function AnimatedBadge({ 
  children, 
  variant = 'default', 
  pulse = false,
  className 
}: AnimatedBadgeProps) {
  const variants = {
    default: 'bg-muted/50 text-muted-foreground border-border/50',
    success: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
    warning: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
    danger: 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20',
    info: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
  }

  const dotVariants = {
    default: 'bg-muted-foreground',
    success: 'bg-emerald-500',
    warning: 'bg-amber-500',
    danger: 'bg-red-500',
    info: 'bg-blue-500',
  }

  return (
    <div
      className={cn(
        'inline-flex items-center gap-2 rounded-full border backdrop-blur-sm px-3 py-1 text-xs font-medium transition-all',
        variants[variant],
        className
      )}
    >
      {pulse && (
        <span className={cn('size-2 rounded-full animate-pulse', dotVariants[variant])} />
      )}
      {children}
    </div>
  )
}
