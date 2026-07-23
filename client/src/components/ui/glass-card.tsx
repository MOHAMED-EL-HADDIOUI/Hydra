import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const glassCardVariants = cva(
  'relative backdrop-blur-xl border transition-all duration-300',
  {
    variants: {
      variant: {
        default: 'bg-background/40 border-border/50 hover:bg-background/60',
        elevated: 'bg-background/60 border-border/60 shadow-2xl hover:shadow-primary/20',
        frosted: 'bg-background/30 border-white/10 backdrop-blur-2xl',
        gradient: 'bg-gradient-to-br from-background/40 to-background/20 border-border/40',
        glow: 'bg-background/40 border-primary/30 shadow-lg shadow-primary/10 hover:shadow-primary/20',
      },
      padding: {
        none: '',
        sm: 'p-4',
        default: 'p-6',
        lg: 'p-8',
      },
      rounded: {
        default: 'rounded-xl',
        lg: 'rounded-2xl',
        full: 'rounded-3xl',
      },
    },
    defaultVariants: {
      variant: 'default',
      padding: 'default',
      rounded: 'default',
    },
  }
)

export interface GlassCardProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof glassCardVariants> {
  hover?: boolean
  glow?: boolean
}

const GlassCard = React.forwardRef<HTMLDivElement, GlassCardProps>(
  ({ className, variant, padding, rounded, hover = true, glow = false, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          glassCardVariants({ variant, padding, rounded }),
          hover && 'hover:scale-[1.02] hover:border-primary/40',
          glow && 'before:absolute before:inset-0 before:rounded-[inherit] before:bg-gradient-to-br before:from-primary/5 before:to-transparent before:opacity-0 hover:before:opacity-100 before:transition-opacity before:-z-10',
          className
        )}
        {...props}
      />
    )
  }
)

GlassCard.displayName = 'GlassCard'

export { GlassCard, glassCardVariants }
