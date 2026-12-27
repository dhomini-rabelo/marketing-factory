import type { InstagramComparisons, InstagramOptionComparison } from '@/api/models/instagram'
import { LibraryFilterButton } from '@/pages/instagram/components/questions/comparisons/library-filter-button'
import {
  BEST_MINIMUM,
  describeComparisonTotals,
  describeOption,
  describeShortComparison,
  describeTypical,
  describeUnannotatedCharacteristics,
  describeVideos,
  FEW_POSTS,
  hasComparableVideo,
  NONE_COMPARABLE,
  VERDICT_LABELS,
} from '@/pages/instagram/utils/comparison-labels'

type ReadOption = InstagramOptionComparison & {
  id: string
  label: string
  bestTotal: number
  commonTotal: number
}

type CharacteristicReadingsProps = {
  comparison: InstagramComparisons['bestAgainstCommon']
}

function listOptions({ characteristics }: InstagramComparisons['bestAgainstCommon']): ReadOption[] {
  return characteristics.flatMap(({ characteristic, best, common, options }) =>
    options
      .filter(({ videos }) => videos.length > 0)
      .map((option) => ({
        ...option,
        id: `${characteristic}-${option.option}`,
        label: describeOption(characteristic, option.option),
        bestTotal: best.length,
        commonTotal: common.length,
      })),
  )
}

function describeDominantBrand({ dominantBrand }: ReadOption): string | null {
  if (!dominantBrand) return null
  return `${dominantBrand.count} de ${dominantBrand.total} são da ${dominantBrand.name}`
}

function describeNumbers(option: ReadOption): string {
  const typical =
    option.typicalTimesNormal === null ? '' : `, ${describeTypical(option.typicalTimesNormal)}`
  const best = hasComparableVideo(option)
    ? `${option.best.length} entre os melhores`
    : NONE_COMPARABLE
  const numbers = `${describeVideos(option.videos.length)}, ${best}${typical}`
  const brand = describeDominantBrand(option)
  return `${option.label} (${numbers})${brand ? `, ${brand}` : ''}`
}

export function CharacteristicReadings({ comparison }: CharacteristicReadingsProps) {
  const { best, common, comparableBrandVideos, watchedBrandVideos } = comparison
  const totals = {
    best: best.length,
    common: common.length,
    comparable: comparableBrandVideos,
    watched: watchedBrandVideos,
  }
  const isShort = best.length < BEST_MINIMUM || common.length < BEST_MINIMUM
  const options = listOptions(comparison)
  const conclusive = options.filter(({ verdict }) => verdict === 'more' || verdict === 'less')
  const noDifference = options.filter(({ verdict }) => verdict === 'no-clear-difference')
  const fewPosts = options.filter(({ verdict }) => verdict === 'few-posts')
  const unannotated = describeUnannotatedCharacteristics(comparison)

  return (
    <div className="grid gap-2 text-[12.5px] text-ink-2">
      <p>{isShort ? describeShortComparison(totals) : describeComparisonTotals(totals)}</p>
      {unannotated && <p>{unannotated}</p>}
      {conclusive.map((option) => (
        <div key={option.id} className="grid gap-1 rounded-3 bg-card p-3 shadow-1">
          <p className="tabular-nums">
            <b className="text-ink">
              {option.label}: {VERDICT_LABELS[option.verdict]}.
            </b>{' '}
            {option.best.length} de {option.bestTotal} entre os melhores, {option.common.length} de{' '}
            {option.commonTotal} entre os comuns. Resultado típico:{' '}
            {describeTypical(option.typicalTimesNormal)}.
            {option.dominantBrand && ` ${describeDominantBrand(option)}.`}
          </p>
          <LibraryFilterButton codes={option.videos} about={option.label} />
        </div>
      ))}
      {noDifference.length > 0 && (
        <p>sem diferença clara: {noDifference.map(describeNumbers).join('; ')}</p>
      )}
      {fewPosts.length > 0 && (
        <p>
          {FEW_POSTS}: {fewPosts.map(describeNumbers).join('; ')}
        </p>
      )}
    </div>
  )
}
