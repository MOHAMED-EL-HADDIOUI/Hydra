import { useQuery } from '@tanstack/react-query'
import { ArrowDown, AlertTriangle, CheckCircle2, Circle, SkipForward, Zap } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useI18n } from '@/i18n'
import { apiFetch } from '@/lib/api'
import { type FallbackEntry, type RoutingData, platformColors } from '@/lib/routing'
import { PageHeader } from '@/components/page-header'
import { ModelsTabs } from '@/components/models-tabs'
import { TableSkeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/empty-state'
import { Boxes } from 'lucide-react'
import { badgeColors, statusColors, iconColors } from '@/lib/colors'

interface ChainNode {
  entry: FallbackEntry
  isPenalized: boolean
  penaltyReason: string | null
}

function platformColor(platform: string): string {
  return platformColors[platform] ?? '#6b7280'
}

function StrategyBadge({ strategy }: { strategy: string }) {
  const labels: Record<string, string> = {
    priority: 'Manual',
    balanced: 'Balanced',
    smartest: 'Smartest',
    fastest: 'Fastest',
    reliable: 'Reliable',
    custom: 'Custom',
  }
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium border ${badgeColors.primary}`}>
      <Zap className="size-3" />
      {labels[strategy] ?? strategy}
    </span>
  )
}

function NodeCard({ node, rank, isLast }: { node: ChainNode; rank: number; isLast: boolean }) {
  const { entry, isPenalized, penaltyReason } = node
  const color = platformColor(entry.platform)

  return (
    <div className="flex flex-col items-center">
      {/* Connector line from previous node */}
      <div className="flex flex-col items-center">
        <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground select-none">
          <ArrowDown className="size-3" />
          <span>429 / error</span>
          <ArrowDown className="size-3" />
        </div>
      </div>

      {/* Node card */}
      <div
        className={`relative w-full max-w-sm rounded-2xl border-2 transition-all ${
          entry.enabled
            ? isPenalized
              ? `${statusColors.warning.border} ${statusColors.warning.bg}`
              : 'border-foreground/10 bg-card hover:border-foreground/25'
            : 'border-dashed border-muted-foreground/30 bg-muted/30 opacity-50'
        }`}
      >
        {/* Rank badge */}
        <div className="absolute -top-3 -left-3 flex size-6 items-center justify-center rounded-full bg-foreground text-background text-[11px] font-bold">
          {rank}
        </div>

        {/* Skip indicator for disabled */}
        {!entry.enabled && (
          <div className="absolute -top-3 -right-3 flex items-center gap-0.5 rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">
            <SkipForward className="size-3" />
            skipped
          </div>
        )}

        <div className="p-4">
          {/* Header */}
          <div className="flex items-start gap-3">
            {/* Platform dot */}
            <div
              className="mt-0.5 size-3 shrink-0 rounded-full"
              style={{ backgroundColor: color }}
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold truncate">{entry.displayName}</h3>
                {entry.enabled ? (
                  <CheckCircle2 className="size-3.5 text-green-500 shrink-0" />
                ) : (
                  <Circle className="size-3.5 text-muted-foreground shrink-0" />
                )}
              </div>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                {entry.platform}
                {entry.sizeLabel && ` · ${entry.sizeLabel}`}
              </p>
            </div>
          </div>

          {/* Meta row */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {entry.supportsVision && (
              <span className={`rounded-full border px-1.5 py-0.5 text-[10px] ${badgeColors.info}`}>
                Vision
              </span>
            )}
            {entry.supportsTools && (
              <span className={`rounded-full border px-1.5 py-0.5 text-[10px] ${badgeColors.primary}`}>
                Tools
              </span>
            )}
            {entry.monthlyTokenBudget && entry.monthlyTokenBudget !== '0' && (
              <span className={`rounded-full border px-1.5 py-0.5 text-[10px] ${badgeColors.neutral}`}>
                {entry.monthlyTokenBudget}
              </span>
            )}
          </div>

          {/* Penalty warning */}
          {isPenalized && penaltyReason && (
            <div className={`mt-2.5 flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] ${statusColors.warning.bg} ${statusColors.warning.text}`}>
              <AlertTriangle className={`size-3 shrink-0 ${iconColors.warning}`} />
              {penaltyReason}
            </div>
          )}
        </div>
      </div>

      {/* Terminal node: end of chain */}
      {isLast && (
        <div className="mt-3 flex flex-col items-center">
          <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground select-none">
            <ArrowDown className="size-3" />
          </div>
          <div className="rounded-full border border-dashed border-muted-foreground/30 bg-muted/50 px-4 py-1.5 text-[11px] text-muted-foreground">
            End of chain — returns error to client
          </div>
        </div>
      )}
    </div>
  )
}

export default function FallbackChainPage() {
  const { t } = useI18n()

  const { data: entries = [], isLoading: entriesLoading } = useQuery<FallbackEntry[]>({
    queryKey: ['fallback'],
    queryFn: () => apiFetch('/api/fallback'),
  })

  const { data: routing } = useQuery<RoutingData>({
    queryKey: ['fallback', 'routing'],
    queryFn: () => apiFetch('/api/fallback/routing'),
    refetchInterval: 15_000,
  })

  if (entriesLoading) {
    return (
      <div>
        <PageHeader
          title="Fallback chain"
          description="Visual flow of request failover"
          divider={false}
          actions={<ModelsTabs />}
        />
        <TableSkeleton rows={5} />
      </div>
    )
  }

  // Build chain nodes from enabled entries, ordered by priority
  const enabledEntries = entries
    .filter(e => e.keyCount > 0)
    .sort((a, b) => a.priority - b.priority)

  const chainNodes: ChainNode[] = enabledEntries.map(entry => {
    const isPenalized = entry.penalty > 0
    const penaltyReason = isPenalized
      ? `−${entry.penalty} penalty (${entry.rateLimitHits} rate-limit hit${entry.rateLimitHits !== 1 ? 's' : ''})`
      : null
    return { entry, isPenalized, penaltyReason }
  })

  const strategy = routing?.strategy ?? 'balanced'

  return (
    <div>
      <PageHeader
        title="Fallback chain"
        description="Visual flow of request failover — when a model returns 429 or an error, the request falls through to the next model in the chain."
        divider={false}
        actions={
          <div className="flex items-center gap-3">
            <StrategyBadge strategy={strategy} />
            <ModelsTabs />
          </div>
        }
      />

      {chainNodes.length === 0 ? (
        <EmptyState
          icon={Boxes}
          title={t('models.noModelsTitle')}
          description={
            <>
              {t('models.noModelsBefore')}
              <Link to="/keys" className="underline text-foreground">
                {t('models.keysPageLink')}
              </Link>
              {t('models.noModelsAfter')}
            </>
          }
        />
      ) : (
        <div className="flex flex-col items-center gap-0 py-4">
          {/* Entry point label */}
          <div className={`mb-2 rounded-full border px-3 py-1 text-[11px] font-medium ${badgeColors.success}`}>
            Request enters here
          </div>

          {chainNodes.map((node, i) => (
            <NodeCard
              key={node.entry.modelDbId}
              node={node}
              rank={i + 1}
              isLast={i === chainNodes.length - 1}
            />
          ))}
        </div>
      )}

      {/* Legend */}
      {chainNodes.length > 0 && (
        <div className="mt-8 rounded-2xl border bg-card p-4">
          <h3 className="text-xs font-medium text-muted-foreground mb-2">How it works</h3>
          <ul className="space-y-1.5 text-xs text-muted-foreground">
            <li className="flex items-start gap-2">
              <span className="mt-0.5 size-1.5 rounded-full bg-foreground shrink-0" />
              Each model is tried in order. On a <code className="rounded bg-muted px-1 py-0.5 text-[10px]">429</code> (rate limit) or server error, the request moves to the next model.
            </li>
            <li className="flex items-start gap-2">
              <AlertTriangle className={`mt-0.5 size-3 shrink-0 ${iconColors.warning}`} />
              <span>Warning borders indicate models with active rate-limit penalties — they are temporarily deprioritized by the routing strategy.</span>
            </li>
            <li className="flex items-start gap-2">
              <SkipForward className={`mt-0.5 size-3 shrink-0 ${iconColors.muted}`} />
              <span>Dashed borders with "skipped" labels are disabled models — they are excluded from the chain until re-enabled.</span>
            </li>
            <li className="flex items-start gap-2">
              <Zap className={`mt-0.5 size-3 shrink-0 ${iconColors.primary}`} />
              <span>
                Current strategy: <strong>{strategy}</strong>.
                {strategy !== 'priority' && ' Models are dynamically reordered by score at request time.'}
              </span>
            </li>
          </ul>
        </div>
      )}
    </div>
  )
}
