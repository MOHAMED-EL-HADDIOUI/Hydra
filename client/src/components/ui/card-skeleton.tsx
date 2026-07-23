import { GlassCard } from './glass-card'
import { Skeleton } from './skeleton'
import { cn } from '@/lib/utils'

interface CardSkeletonProps {
  variant?: 'default' | 'stat' | 'provider' | 'chart'
  count?: number
  className?: string
}

export function CardSkeleton({ variant = 'default', count = 1, className }: CardSkeletonProps) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <GlassCard
          key={i}
          variant="elevated"
          rounded="lg"
          className={cn('animate-pulse', className)}
        >
          {variant === 'stat' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="size-10 rounded-xl" />
              </div>
              <Skeleton className="h-8 w-20" />
              <Skeleton className="h-3 w-32" />
            </div>
          )}

          {variant === 'provider' && (
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Skeleton className="size-12 rounded-xl flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-5 w-32" />
                  <Skeleton className="h-4 w-full" />
                </div>
                <Skeleton className="h-6 w-20 rounded-full" />
              </div>
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border/50">
                <div className="space-y-2">
                  <Skeleton className="h-3 w-16" />
                  <Skeleton className="h-5 w-12" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-3 w-16" />
                  <Skeleton className="h-5 w-12" />
                </div>
              </div>
            </div>
          )}

          {variant === 'chart' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <Skeleton className="h-5 w-32" />
                  <Skeleton className="h-4 w-48" />
                </div>
                <Skeleton className="h-8 w-24" />
              </div>
              <Skeleton className="h-64 w-full rounded-xl" />
            </div>
          )}

          {variant === 'default' && (
            <div className="space-y-3">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          )}
        </GlassCard>
      ))}
    </>
  )
}
