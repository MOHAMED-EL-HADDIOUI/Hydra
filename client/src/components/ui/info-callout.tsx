import { type ReactNode } from 'react'
import { Info, AlertTriangle, CheckCircle, XCircle, Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'

interface InfoCalloutProps {
  variant?: 'info' | 'warning' | 'success' | 'error' | 'tip'
  title?: string
  children: ReactNode
  className?: string
}

const variantConfig = {
  info: {
    icon: Info,
    bg: 'from-blue-500/10 to-cyan-500/5',
    border: 'border-blue-500/30',
    iconColor: 'text-blue-500',
    titleColor: 'text-blue-700 dark:text-blue-300',
  },
  warning: {
    icon: AlertTriangle,
    bg: 'from-amber-500/10 to-orange-500/5',
    border: 'border-amber-500/30',
    iconColor: 'text-amber-500',
    titleColor: 'text-amber-700 dark:text-amber-300',
  },
  success: {
    icon: CheckCircle,
    bg: 'from-emerald-500/10 to-green-500/5',
    border: 'border-emerald-500/30',
    iconColor: 'text-emerald-500',
    titleColor: 'text-emerald-700 dark:text-emerald-300',
  },
  error: {
    icon: XCircle,
    bg: 'from-red-500/10 to-pink-500/5',
    border: 'border-red-500/30',
    iconColor: 'text-red-500',
    titleColor: 'text-red-700 dark:text-red-300',
  },
  tip: {
    icon: Sparkles,
    bg: 'from-purple-500/10 to-pink-500/5',
    border: 'border-purple-500/30',
    iconColor: 'text-purple-500',
    titleColor: 'text-purple-700 dark:text-purple-300',
  },
}

export function InfoCallout({ 
  variant = 'info', 
  title, 
  children, 
  className 
}: InfoCalloutProps) {
  const config = variantConfig[variant]
  const Icon = config.icon

  return (
    <div
      className={cn(
        'relative rounded-2xl border backdrop-blur-sm p-4',
        'bg-gradient-to-br',
        config.bg,
        config.border,
        className
      )}
    >
      <div className="flex gap-3">
        <div className={cn('flex-shrink-0 mt-0.5', config.iconColor)}>
          <Icon className="size-5" />
        </div>
        <div className="flex-1 min-w-0 space-y-1">
          {title && (
            <h4 className={cn('font-semibold text-sm', config.titleColor)}>
              {title}
            </h4>
          )}
          <div className="text-sm text-foreground/90 leading-relaxed">
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}
