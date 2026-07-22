import { Link } from 'react-router-dom'
import { AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useI18n } from '@/i18n'

export default function NotFoundPage() {
  const { t } = useI18n()
  return (
    <div className="flex justify-center py-16">
      <div className="w-full max-w-md rounded-3xl border bg-card p-8 text-center">
        <div className="mx-auto size-12 rounded-2xl bg-primary/10 flex items-center justify-center">
          <AlertTriangle className="size-6 text-primary" />
        </div>
        <h1 className="mt-5 text-lg font-semibold">{t('notFound.title')}</h1>
        <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">{t('notFound.description')}</p>
        <div className="mt-6">
          <Link to="/">
            <Button size="sm">{t('errors.goHome')}</Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
