import { CompetitorsSources } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-sources'
import { isSameBrand } from '@/pages/channel/tiktok/components/chapters/competitors/utils/brands'
import { describeSearchOnly } from '@/pages/channel/tiktok/components/chapters/competitors/utils/describe-search-only'
import { ShowMoreButton } from '@/pages/channel/tiktok/components/shared/show-more-button'
import { SourceMark } from '@/pages/channel/tiktok/components/shared/source-mark'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { useCappedItems } from '@/pages/channel/tiktok/hooks/use-capped-items'
import { describeWebAbsence, NO_PAGE_OPENED } from '@/pages/channel/tiktok/utils/describe-web-absence'

const MINIMUM_BRANDS = 3

export function CompetitorsCriticisms() {
  const { round } = useTiktokRound()
  const repeated = round.data.competitors.criticisms
    .map((entry) => ({
      ...entry,
      brands: entry.brands.filter(
        (name, index) => entry.brands.findIndex((other) => isSameBrand(other, name)) === index,
      ),
    }))
    .filter(({ brands }) => brands.length >= MINIMUM_BRANDS)
  const { state, actions } = useCappedItems(repeated)
  const absence = describeWebAbsence(round)
  const items = state.visibleItems.map((entry) => ({ ...entry, searchOnly: describeSearchOnly(entry.evidences) }))

  return (
    <div className="grid gap-1.5 rounded-3 bg-card px-4 py-3 shadow-1">
      {repeated.length === 0 && (
        <p className="text-[12.5px] font-semibold text-attention">
          {absence === NO_PAGE_OPENED ? absence : 'nenhuma crítica vista em 3 marcas'}
        </p>
      )}
      <ul>
        {items.map(({ criticism, brands, evidences, searchOnly }, index) => (
          <li key={`${criticism} ${index}`} className="border-t border-line py-2 first:border-t-0">
            <p className="flex flex-wrap items-center gap-x-2 text-[13.5px]">
              <b>{criticism}</b>
              <span className="text-[12px] text-ink-2">
                lida sobre {brands.length} marcas: {brands.join(', ')}
              </span>
              {searchOnly && <span className="text-[12px] font-semibold text-attention">{searchOnly}</span>}
              <SourceMark kind="web" />
            </p>
            <details className="text-[12px]">
              <summary className="cursor-pointer font-semibold text-brand">
                ver o que foi lido ({evidences.length})
              </summary>
              <div className="pt-1.5">
                <CompetitorsSources evidences={evidences} />
              </div>
            </details>
          </li>
        ))}
      </ul>
      <ShowMoreButton hiddenCount={state.hiddenCount} isExpanded={state.isExpanded} onClick={actions.toggle} />
    </div>
  )
}
