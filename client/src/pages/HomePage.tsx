import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  Key, Play, ArrowRight, Globe, Shield,
  Sparkles, Server, ArrowUpRight, ChevronRight,
} from 'lucide-react'
import { apiFetch } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { GettingStarted } from '@/components/getting-started'
import { Background3D } from '@/components/background-3d'
import { useI18n } from '@/i18n'

interface SummaryData {
  totalRequests: number
  successRate: number
  totalInputTokens: number
  totalOutputTokens: number
  avgLatencyMs: number
  estimatedCostSavings: number
}

function formatTokens(n?: number): string {
  if (!n) return '0'
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`
  return String(n)
}

const FEATURES = [
  {
    icon: Globe,
    titleKey: 'home.feature1Title',
    descKey: 'home.feature1Desc',
  },
  {
    icon: Shield,
    titleKey: 'home.feature2Title',
    descKey: 'home.feature2Desc',
  },
  {
    icon: Sparkles,
    titleKey: 'home.feature3Title',
    descKey: 'home.feature3Desc',
  },
  {
    icon: Server,
    titleKey: 'home.feature4Title',
    descKey: 'home.feature4Desc',
  },
]

export default function HomePage() {
  const { t } = useI18n()

  const { data: summary, isLoading: summaryLoading } = useQuery<SummaryData>({
    queryKey: ['analytics', 'summary', '30d'],
    queryFn: () => apiFetch('/api/analytics/summary?range=30d'),
  })

  const { data: keys = [] } = useQuery<unknown[]>({
    queryKey: ['keys'],
    queryFn: () => apiFetch('/api/keys'),
  })

  const hasKeys = keys.length > 0

  return (
    <div className="relative">
      <Background3D className="absolute inset-0" />

      <div className="relative z-10 -mx-6 -mt-8 px-6 pt-8 pb-16">
        {/* Hero */}
        <section className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 rounded-full border bg-card/60 backdrop-blur-sm px-4 py-1.5 text-xs font-medium text-muted-foreground mb-6">
            <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
            {t('home.heroBadge')}
          </div>

          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight leading-tight">
            {t('home.heroTitle')}{' '}
            <span className="text-primary">{t('home.heroHighlight')}</span>
          </h1>

          <p className="mt-5 text-base sm:text-lg text-muted-foreground leading-relaxed max-w-xl mx-auto">
            {t('home.heroDescription')}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 mt-8">
            <Link to={hasKeys ? '/playground' : '/keys'}>
              <Button size="lg" className="rounded-xl px-6">
                {hasKeys ? t('home.heroCtaPrimary') : t('home.heroCtaSetup')}
                <ArrowRight className="size-4" />
              </Button>
            </Link>
            <a href="https://github.com/MOHAMED-EL-HADDIOUI/Hydra" target="_blank" rel="noopener noreferrer">
              <Button variant="outline" size="lg" className="rounded-xl px-6">
                {t('home.heroCtaSecondary')}
                <ArrowUpRight className="size-4" />
              </Button>
            </a>
          </div>
        </section>

        {/* Stats */}
        {!summaryLoading && summary && (
          <section className="max-w-3xl mx-auto mb-16">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard
                value={formatTokens((summary.totalInputTokens ?? 0) + (summary.totalOutputTokens ?? 0))}
                label={t('home.statTokens')}
              />
              <StatCard
                value={`${summary.totalRequests}`}
                label={t('home.statRequests')}
              />
              <StatCard
                value={`${summary.successRate}%`}
                label={t('home.statSuccess')}
              />
              <StatCard
                value={`$${(summary.estimatedCostSavings ?? 0).toFixed(0)}`}
                label={t('home.statSaved')}
              />
            </div>
          </section>
        )}

        {/* Getting started */}
        <section className="max-w-3xl mx-auto mb-16">
          <GettingStarted />
        </section>

        {/* Features */}
        <section className="max-w-4xl mx-auto mb-16">
          <div className="text-center mb-10">
            <h2 className="text-2xl font-semibold tracking-tight">{t('home.featuresTitle')}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{t('home.featuresSubtitle')}</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {FEATURES.map((f, i) => (
              <div
                key={i}
                className="group rounded-3xl border bg-card/60 backdrop-blur-sm p-6 transition-colors hover:bg-card/90"
              >
                <div className="size-10 rounded-2xl bg-primary/10 flex items-center justify-center mb-4 transition-colors group-hover:bg-primary/15">
                  <f.icon className="size-5 text-primary" />
                </div>
                <h3 className="text-sm font-semibold">{t(f.titleKey)}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">{t(f.descKey)}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Quick actions */}
        <section className="max-w-3xl mx-auto">
          <div className="rounded-3xl border bg-card/60 backdrop-blur-sm p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
              <div className="flex-1">
                <h2 className="text-lg font-semibold">{t('home.ctaTitle')}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{t('home.ctaDescription')}</p>
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                <Link to="/playground">
                  <Button variant="outline" size="sm" className="rounded-xl">
                    <Play className="size-3.5" />
                    {t('home.ctaPlayground')}
                    <ChevronRight className="size-3.5" />
                  </Button>
                </Link>
                <Link to="/keys">
                  <Button size="sm" className="rounded-xl">
                    <Key className="size-3.5" />
                    {t('home.ctaKeys')}
                  </Button>
                </Link>
              </div>
            </div>

            {/* API snippet */}
            <div className="mt-6 rounded-xl border bg-background/50 p-4">
              <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider mb-2">
                {t('home.quickStart')}
              </p>
              <pre className="text-xs font-mono leading-relaxed overflow-x-auto">
                <code>
                  <span className="text-muted-foreground">{'// '}</span>
                  <span className="text-muted-foreground">{t('home.snippetComment')}</span>
                  {'\n'}
                  <span className="text-pink-600 dark:text-pink-400">curl</span>
                  {' '}
                  <span className="text-muted-foreground">-X POST</span>
                  {' '}
                  <span className="text-emerald-600 dark:text-emerald-400">http://localhost:3001/v1/chat/completions</span>
                  {' \\\n'}
                  {'  '}
                  <span className="text-muted-foreground">-H</span>
                  {' '}
                  <span className="text-amber-600 dark:text-amber-400">"Content-Type: application/json"</span>
                  {' \\\n'}
                  {'  '}
                  <span className="text-muted-foreground">-d</span>
                  {' '}
                  <span className="text-amber-600 dark:text-amber-400">'{'{'}</span>
                  <span className="text-amber-600 dark:text-amber-400">"model": "auto"</span>
                  <span className="text-amber-600 dark:text-amber-400">{'}'}'</span>
                </code>
              </pre>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

function StatCard({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-3xl border bg-card/60 backdrop-blur-sm px-5 py-4 text-center">
      <p className="text-2xl font-bold tabular-nums text-foreground">{value}</p>
      <p className="text-[11px] text-muted-foreground uppercase tracking-wider mt-1">{label}</p>
    </div>
  )
}
