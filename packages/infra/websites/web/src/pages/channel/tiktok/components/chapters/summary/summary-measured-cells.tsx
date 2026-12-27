import {
  describeLastPost,
  describeLongWindow,
  describeMedianBase,
  describeShortWindow,
} from '@/pages/channel/tiktok/components/chapters/summary/utils/describe-profile-cells'
import { ValueText } from '@/pages/channel/tiktok/components/shared/value-text'
import type { BrandReading, MeasuredProfile } from '@/pages/channel/tiktok/utils/brand-readings'
import { describeMedian } from '@/pages/channel/tiktok/utils/describe-readings'
import { formatNumber } from '@/pages/channel/tiktok/utils/number-format'

type SummaryMeasuredCellsProps = { brand: BrandReading; measured: MeasuredProfile }

export function SummaryMeasuredCells({ brand, measured }: SummaryMeasuredCellsProps) {
  const { reading, rhythm } = measured
  const followers = brand.profile?.followers
  const medianBase = describeMedianBase(measured)

  return (
    <>
      <td className="py-2 pr-2">
        {followers === undefined ? 'sem dado' : <ValueText value={followers} />}
      </td>
      <td className="py-2 pr-2">{describeLastPost(measured)}</td>
      <td className="py-2 pr-2 font-bold">{describeShortWindow(measured)}</td>
      <td className="py-2 pr-2 font-bold">{describeLongWindow(measured)}</td>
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
