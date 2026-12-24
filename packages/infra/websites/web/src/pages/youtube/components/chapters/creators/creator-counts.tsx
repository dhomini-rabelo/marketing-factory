import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { ValueBar } from '@/pages/seo/components/seo-tab/value-bar'
import { ShowMoreButton } from '@/pages/youtube/components/study/show-more-button'
import { useCappedItems } from '@/pages/youtube/hooks/use-capped-items'
import type { CreatorCount } from '@/pages/youtube/utils/creator-summary'

type CreatorCountsProps = {
  title: string
  caveat: string
  counts: CreatorCount[]
}

export function CreatorCounts({ title, caveat, counts }: CreatorCountsProps) {
  const { state, actions } = useCappedItems(counts)
  const maxChannels = Math.max(0, ...counts.map(({ channels }) => channels))

  return (
    <div role="group" aria-label={title} className="grid min-w-0 content-start gap-2 rounded-3 bg-card p-3 shadow-1">
      <header>
        <h4 className="text-[13px] font-bold">{title}</h4>
        <p className="text-[11.5px] text-ink-3">{caveat}</p>
      </header>
      {counts.length === 0 ? (
        <p className="text-[13px] text-ink-3">Não medido nesta pesquisa.</p>
      ) : (
        <table className="w-full border-collapse text-left text-[13px]">
          <thead>
            <tr className="text-[11.5px] text-ink-3">
              <th className="py-1 font-semibold">Grupo</th>
              <th className="py-1 font-semibold">Canais</th>
              <th className="py-1 text-right font-semibold">Em português</th>
            </tr>
          </thead>
          <tbody>
            {state.visibleItems.map(({ label, channels, portuguese }) => (
              <tr key={label} className="border-t border-line">
                <td className="py-1 pr-2 first-letter:uppercase">{label}</td>
                <td className="w-[38%] py-1 pr-2">
                  <ValueBar value={channels} max={maxChannels} label={formatNumber(channels)} />
                </td>
                <td className="py-1 text-right tabular-nums">{formatNumber(portuguese)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <ShowMoreButton hiddenCount={state.hiddenCount} isExpanded={state.isExpanded} onClick={actions.toggle} />
    </div>
  )
}
