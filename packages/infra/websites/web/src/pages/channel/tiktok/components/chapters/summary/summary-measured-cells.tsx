import {
  describeLastPost,
  describeMedianBase,
  describeStandstill,
} from '@/pages/channel/tiktok/components/chapters/summary/utils/describe-profile-cells'
import { SummaryWindowCell } from '@/pages/channel/tiktok/components/chapters/summary/summary-window-cell'
import { ValueText } from '@/pages/channel/tiktok/components/shared/value-text'
import type { BrandReading, MeasuredProfile } from '@/pages/channel/tiktok/utils/brand-readings'
import { describeMedian } from '@/pages/channel/tiktok/utils/describe-readings'
import { formatFollowers, formatNumber } from '@/pages/channel/tiktok/utils/number-format'
import { isMissing } from '@/pages/channel/tiktok/utils/round-values'

type SummaryMeasuredCellsProps = { brand: BrandReading; measured: MeasuredProfile }

export function SummaryMeasuredCells({ brand, measured }: SummaryMeasuredCellsProps) {
  const { reading, rhythm } = measured
  const followers = brand.profile?.followers
  const standstill = describeStandstill(measured)
  const medianBase = describeMedianBase(measured)

  return (
    <>
      <td className="py-2 pr-2">
        {followers === undefined ? (
          'sem dado'
        ) : (
          <ValueText value={isMissing(followers) ? followers : formatFollowers(followers)} />
        )}
      </td>
      <td className="py-2 pr-2">
        {describeLastPost(measured)}
        {standstill && (
          <span className="block whitespace-nowrap text-[11.5px] text-ink-3">{standstill}</span>
        )}
      </td>
      <SummaryWindowCell reading={reading} window={rhythm.last28Days} />
      <SummaryWindowCell reading={reading} window={rhythm.last84Days} />
      <td className="py-2 pr-2">
        {rhythm.postsPerWeek === null ? 'sem número' : formatNumber(rhythm.postsPerWeek)}
      </td>
      <td className="py-2 pr-2">
        {describeMedian(reading.posts.map((dated) => dated.post))}
        {medianBase && <span className="block text-[11.5px] text-ink-3">{medianBase}</span>}
      </td>
    </>
  )
}
