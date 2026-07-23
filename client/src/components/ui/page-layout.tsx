import { type ReactNode } from 'react'
import { PageHeader } from '@/components/page-header'
import { cn } from '@/lib/utils'

interface PageLayoutProps {
  title: string
  description?: string
  actions?: ReactNode
  children: ReactNode
  maxWidth?: 'default' | 'wide' | 'full'
  className?: string
}

export function PageLayout({
  title,
  description,
  actions,
  children,
  maxWidth = 'default',
  className,
}: PageLayoutProps) {
  const widthClasses = {
    default: 'max-w-6xl',
    wide: 'max-w-7xl',
    full: 'max-w-full',
  }

  return (
    <div className={cn('relative -mx-6 -mt-8 px-6 pt-8 pb-12', className)}>
      {/* Header */}
      <div className="mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <PageHeader
          title={title}
          description={description}
        />
        {actions && (
          <div className="mt-4">
            {actions}
          </div>
        )}
      </div>

      {/* Content */}
      <div className={cn('mx-auto space-y-6', widthClasses[maxWidth])}>
        {children}
      </div>
    </div>
  )
}
