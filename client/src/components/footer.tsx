import { Link } from 'react-router-dom'
import { useI18n } from '@/i18n'

export function Footer() {
  const { t } = useI18n()
  return (
    <footer className="border-t bg-background/60 backdrop-blur-sm">
      <div className="mx-auto max-w-6xl px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          <img src="/favicon.svg" alt="" className="size-4" />
          <span className="font-medium text-foreground/80">Hydra</span>
          <span className="text-muted-foreground/60">·</span>
          <span>{t('footer.copyright', { year: new Date().getFullYear() })}</span>
        </div>
        <div className="flex items-center gap-4">
          <a
            href="https://github.com/MOHAMED-EL-HADDIOUI/Hydra"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground transition-colors"
          >
            {t('footer.github')}
          </a>
          <Link to="/health" className="hover:text-foreground transition-colors">
            {t('footer.status')}
          </Link>
          <span className="text-muted-foreground/50">v{typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '0.0.0'}</span>
        </div>
      </div>
    </footer>
  )
}
