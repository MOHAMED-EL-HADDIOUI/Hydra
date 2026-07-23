import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  Key, Play, ArrowRight, Globe, Shield,
  Sparkles, Server, ArrowUpRight, ChevronRight,
  Zap, TrendingUp, Activity, Layers, Code2, Copy, Check
} from 'lucide-react'
import { apiFetch } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { GettingStarted } from '@/components/getting-started'
import { StatCard } from '@/components/ui/stat-card'
import { GlassCard } from '@/components/ui/glass-card'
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

function formatLatency(ms?: number): string {
  if (!ms) return '0ms'
  if (ms >= 1000) return `${(ms / 1000).toFixed(1)}s`
  return `${Math.round(ms)}ms`
}

const FEATURES = [
  {
    icon: Globe,
    titleKey: 'home.feature1Title',
    descKey: 'home.feature1Desc',
    gradient: 'from-blue-500/10 to-cyan-500/10',
    iconColor: 'text-blue-400'
  },
  {
    icon: Shield,
    titleKey: 'home.feature2Title',
    descKey: 'home.feature2Desc',
    gradient: 'from-emerald-500/10 to-green-500/10',
    iconColor: 'text-emerald-400'
  },
  {
    icon: Sparkles,
    titleKey: 'home.feature3Title',
    descKey: 'home.feature3Desc',
    gradient: 'from-purple-500/10 to-pink-500/10',
    iconColor: 'text-purple-400'
  },
  {
    icon: Server,
    titleKey: 'home.feature4Title',
    descKey: 'home.feature4Desc',
    gradient: 'from-amber-500/10 to-orange-500/10',
    iconColor: 'text-amber-400'
  },
]

export default function HomePage() {
  const { t } = useI18n()
  const [activeTab, setActiveTab] = useState<'curl' | 'python' | 'js'>('curl')
  const [copied, setCopied] = useState(false)

  const { data: summary, isLoading: summaryLoading } = useQuery<SummaryData>({
    queryKey: ['analytics', 'summary', '30d'],
    queryFn: () => apiFetch('/api/analytics/summary?range=30d'),
  })

  const { data: keys = [] } = useQuery<unknown[]>({
    queryKey: ['keys'],
    queryFn: () => apiFetch('/api/keys'),
  })

  const hasKeys = keys.length > 0
  const totalTokens = (summary?.totalInputTokens ?? 0) + (summary?.totalOutputTokens ?? 0)

  const codeSnippets = {
    curl: `curl http://localhost:3001/v1/chat/completions \\
  -H "Content-Type: application/json" \\
  -d '{"model": "auto", "messages": [{"role": "user", "content": "Hello Hydra!"}]}'`,
    python: `import openai

client = openai.OpenAI(
    base_url="http://localhost:3001/v1",
    api_key="hydra-key"
)

response = client.chat.completions.create(
    model="auto",
    messages=[{"role": "user", "content": "Hello Hydra!"}]
)`,
    js: `import OpenAI from 'openai';

const client = new OpenAI({
  baseURL: 'http://localhost:3001/v1',
  apiKey: 'hydra-key'
});

const response = await client.chat.completions.create({
  model: 'auto',
  messages: [{ role: 'user', content: 'Hello Hydra!' }]
});`
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(codeSnippets[activeTab])
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="relative -mx-6 -mt-8 px-6 pt-8">
      {/* Hero Section - Modern & Bold */}
      <section className="text-center max-w-4xl mx-auto mb-20 pt-8">
        {/* Status Badge */}
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 backdrop-blur-md px-4 py-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400 mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700 shadow-lg shadow-emerald-500/10">
          <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
          {t('home.heroBadge')}
        </div>

        {/* Main Heading */}
        <h1 className="text-5xl sm:text-7xl font-extrabold tracking-tight leading-[1.1] mb-6 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-100">
          <span className="bg-gradient-to-r from-foreground via-foreground to-foreground/70 bg-clip-text text-transparent">
            {t('home.heroTitle')}{' '}
          </span>
          <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            {t('home.heroHighlight')}
          </span>
        </h1>

        {/* Description */}
        <p className="text-lg sm:text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto mb-10 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-200">
          {t('home.heroDescription')}
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4 mb-12 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-300">
          <Link to={hasKeys ? '/playground' : '/keys'}>
            <Button 
              size="lg" 
              className="rounded-2xl px-8 h-14 text-base font-semibold shadow-xl shadow-primary/25 hover:shadow-2xl hover:shadow-primary/35 hover:-translate-y-0.5 transition-all duration-300"
            >
              {hasKeys ? t('home.heroCtaPrimary') : t('home.heroCtaSetup')}
              <ArrowRight className="size-5 ml-2" />
            </Button>
          </Link>
          <a href="https://github.com/MOHAMED-EL-HADDIOUI/Hydra" target="_blank" rel="noopener noreferrer">
            <Button 
              variant="outline" 
              size="lg" 
              className="rounded-2xl px-8 h-14 text-base font-semibold backdrop-blur-md border-border/60 hover:bg-primary/5 transition-all duration-300"
            >
              {t('home.heroCtaSecondary')}
              <ArrowUpRight className="size-5 ml-2" />
            </Button>
          </a>
        </div>

        {/* Floating Metrics */}
        {!summaryLoading && summary && summary.totalRequests > 0 && (
          <div className="flex flex-wrap justify-center gap-8 text-sm text-muted-foreground animate-in fade-in slide-in-from-bottom-4 duration-700 delay-500">
            <div className="flex items-center gap-2">
              <Activity className="size-4 text-primary animate-pulse" />
              <span className="font-semibold text-foreground">{summary.totalRequests}</span>
              <span>requests served</span>
            </div>
            <div className="flex items-center gap-2">
              <Zap className="size-4 text-amber-400" />
              <span className="font-semibold text-foreground">{formatLatency(summary.avgLatencyMs)}</span>
              <span>avg latency</span>
            </div>
            <div className="flex items-center gap-2">
              <TrendingUp className="size-4 text-emerald-400" />
              <span className="font-semibold text-foreground">${(summary.estimatedCostSavings ?? 0).toFixed(0)}</span>
              <span>saved</span>
            </div>
          </div>
        )}
      </section>

      {/* Stats Dashboard */}
      {!summaryLoading && summary && summary.totalRequests > 0 && (
        <section className="max-w-6xl mx-auto mb-20 animate-in fade-in zoom-in-95 duration-700 delay-700">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title={t('home.statTokens')}
              value={formatTokens(totalTokens)}
              icon={Layers}
              variant="primary"
              description={`${formatTokens(summary.totalInputTokens)} in · ${formatTokens(summary.totalOutputTokens)} out`}
            />
            <StatCard
              title={t('home.statRequests')}
              value={summary.totalRequests.toLocaleString()}
              icon={Activity}
              variant="success"
              description="Last 30 days"
            />
            <StatCard
              title={t('home.statSuccess')}
              value={`${summary.successRate}%`}
              icon={TrendingUp}
              variant="warning"
              description={`${Math.round(summary.totalRequests * summary.successRate / 100)} successful`}
            />
            <StatCard
              title={t('home.statSaved')}
              value={`$${(summary.estimatedCostSavings ?? 0).toFixed(0)}`}
              icon={Sparkles}
              variant="default"
              description="Estimated cost savings"
            />
          </div>
        </section>
      )}

      {/* Getting Started */}
      <section className="max-w-4xl mx-auto mb-20 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-300">
        <GettingStarted />
      </section>

      {/* Features Grid */}
      <section className="max-w-6xl mx-auto mb-20 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-500">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
            {t('home.featuresTitle')}
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            {t('home.featuresSubtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {FEATURES.map((f, i) => (
            <GlassCard
              key={i}
              variant="gradient"
              rounded="lg"
              hover
              glow
              className={`group relative overflow-hidden bg-gradient-to-br ${f.gradient} transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl`}
            >
              {/* Decorative gradient orb */}
              <div className="absolute -right-12 -top-12 size-40 rounded-full bg-gradient-to-br from-primary/20 to-transparent blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              
              <div className="relative">
                <div className={`size-14 rounded-2xl bg-gradient-to-br from-background/70 to-background/40 backdrop-blur-md flex items-center justify-center mb-5 transition-all duration-300 group-hover:scale-110 group-hover:rotate-3 shadow-md`}>
                  <f.icon className={`size-7 ${f.iconColor}`} />
                </div>
                <h3 className="text-lg font-semibold mb-2">{t(f.titleKey)}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {t(f.descKey)}
                </p>
              </div>
            </GlassCard>
          ))}
        </div>
      </section>

      {/* Quick Actions & Code Snippet CTA */}
      <section className="max-w-4xl mx-auto mb-12 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-700">
        <GlassCard 
          variant="elevated" 
          rounded="lg"
          className="bg-gradient-to-br from-primary/5 to-purple-500/5 border-primary/20 p-6 sm:p-8"
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-8">
            <div className="flex-1">
              <h2 className="text-2xl font-bold mb-2">{t('home.ctaTitle')}</h2>
              <p className="text-muted-foreground text-base">
                {t('home.ctaDescription')}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link to="/playground">
                <Button 
                  variant="outline" 
                  size="lg" 
                  className="rounded-xl backdrop-blur-md border-border/50 hover:bg-primary/10 transition-all"
                >
                  <Play className="size-4" />
                  {t('home.ctaPlayground')}
                  <ChevronRight className="size-4" />
                </Button>
              </Link>
              <Link to="/keys">
                <Button 
                  size="lg" 
                  className="rounded-xl shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all"
                >
                  <Key className="size-4" />
                  {t('home.ctaKeys')}
                </Button>
              </Link>
            </div>
          </div>

          {/* Interactive Code Snippet Tabs */}
          <div className="mt-8 rounded-2xl border border-border/50 bg-background/80 backdrop-blur-md overflow-hidden shadow-xl">
            <div className="flex items-center justify-between px-4 py-3 border-b border-border/40 bg-muted/40">
              <div className="flex items-center gap-2">
                <Code2 className="size-4 text-primary" />
                <span className="text-xs font-mono font-semibold uppercase tracking-wider text-muted-foreground">
                  Quick Integration
                </span>
              </div>
              <div className="flex items-center gap-2">
                {(['curl', 'python', 'js'] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-3 py-1 text-xs font-medium rounded-lg transition-all ${
                      activeTab === tab
                        ? 'bg-primary text-primary-foreground shadow-sm'
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                    }`}
                  >
                    {tab.toUpperCase()}
                  </button>
                ))}
                <button
                  onClick={handleCopy}
                  className="ml-2 p-1.5 text-muted-foreground hover:text-foreground rounded-lg hover:bg-muted transition-colors"
                  title="Copy code"
                >
                  {copied ? <Check className="size-4 text-emerald-500" /> : <Copy className="size-4" />}
                </button>
              </div>
            </div>
            <pre className="p-4 text-xs sm:text-sm font-mono leading-relaxed overflow-x-auto scrollbar-thin">
              <code className="text-foreground">{codeSnippets[activeTab]}</code>
            </pre>
          </div>
        </GlassCard>
      </section>
    </div>
  )
}

