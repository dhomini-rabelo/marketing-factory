import { X_EMPTY_CARD_CLASS_NAME } from '@/pages/x/components/competitor/x-table-class-names'
import { cn } from '@/layout/utils/styles'
import { XReason } from '@/pages/x/components/common/x-reason'
import { XOverviewSection } from '@/pages/x/components/overview/x-overview-section'
import {
  X_PERFORMANCE_COLUMNS_CLASS_NAME,
  X_PERFORMANCE_WITH_REPEATS_CLASS_NAME,
} from '@/pages/x/components/overview/x-performance-class-names'
import { XPerformanceRow } from '@/pages/x/components/overview/x-performance-row'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { X_LOAD_FAILED } from '@/pages/x/utils/format-x-number'
import {
  describeXEnteringPosts,
  listXEnteringPosts,
  listXOpeningRows,
  X_OPENING_POSTS_LABEL,
} from '@/pages/x/utils/x-performance'

const MINIMUM_YIELD_SCALE = 2

export function XPerformance() {
  const { round, indicators } = useXRound()
  const rows = listXOpeningRows(indicators?.indicators ?? [])
  const entering = listXEnteringPosts({
    competitors: round.competitors,
    postIndicators: indicators?.posts ?? [],
  })
  const scale = Math.max(MINIMUM_YIELD_SCALE, ...rows.map((row) => row.yieldValue ?? 0))
  const hasRepeats = entering.length !== 1

  return (
    <XOverviewSection
      title="O que rende acima do normal"
      note={rows.length > 0 ? describeXEnteringPosts(entering) : undefined}
    >
      {!indicators && <p className={X_EMPTY_CARD_CLASS_NAME}>{X_LOAD_FAILED}</p>}
      {indicators && rows.length === 0 && round.competitors.length === 0 && (
        <p className={X_EMPTY_CARD_CLASS_NAME}>Ainda não coletado</p>
      )}
      {indicators && rows.length === 0 && round.competitors.length > 0 && (
        <XReason field="posts" isCard />
      )}
      {rows.length > 0 && (
        <div className="min-w-0 rounded-3 bg-card text-[13px] shadow-1">
          <div
            aria-hidden
            className={cn(
              'hidden border-b border-line py-2 pr-6 pl-7 text-xs font-semibold text-ink-3 sm:grid',
              hasRepeats ? X_PERFORMANCE_WITH_REPEATS_CLASS_NAME : X_PERFORMANCE_COLUMNS_CLASS_NAME,
            )}
          >
            <span>Abertura</span>
            <span>Rendimento (marca em 1×)</span>
            <span>{X_OPENING_POSTS_LABEL}</span>
            <span>Fatia</span>
            <span>Entre os mais fortes</span>
            <span>Salvos</span>
            {hasRepeats && <span>Onde se repete</span>}
          </div>
          <div>
            {rows.map((row) => (
              <XPerformanceRow
                key={row.opening}
                row={row}
                scale={scale}
                hasRepeats={hasRepeats}
              />
            ))}
          </div>
        </div>
      )}
    </XOverviewSection>
  )
}
