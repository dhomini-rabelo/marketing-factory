import { TiktokAccountConfirmation } from '@/api/models/tiktok-round-data'
import { SummaryMeasuredCells } from '@/pages/channel/tiktok/components/chapters/summary/summary-measured-cells'
import { SummaryReadPeriod } from '@/pages/channel/tiktok/components/chapters/summary/summary-read-period'
import { SummaryUgcCell } from '@/pages/channel/tiktok/components/chapters/summary/summary-ugc-cell'
import {
  describeMissingPosts,
  describeSample,
} from '@/pages/channel/tiktok/components/chapters/summary/utils/describe-profile-cells'
import type { BrandReading } from '@/pages/channel/tiktok/utils/brand-readings'
import type { BrandUgc } from '@/pages/channel/tiktok/utils/brand-ugc'
import { UNCONFIRMED_ACCOUNT } from '@/pages/channel/tiktok/utils/describe-readings'

const UNMEASURED_COLUMNS = 6

type SummaryProfileRowProps = { brand: BrandReading; ugc: BrandUgc; showsReadPeriod: boolean }

export function SummaryProfileRow({ brand, ugc, showsReadPeriod }: SummaryProfileRowProps) {
  const { profile, measured } = brand

  return (
    <tr className="border-t border-line align-top">
      <th scope="row" className="py-2 pr-2 text-left">
        <span className="block text-[13.5px] font-bold">{brand.brand}</span>
        {profile?.account && (
          <span className="block text-[11.5px] font-normal text-ink-3">@{profile.account}</span>
        )}
        {profile?.confirmation === TiktokAccountConfirmation.UNCONFIRMED && (
          <span className="block text-[11.5px] font-bold text-ink-2">{UNCONFIRMED_ACCOUNT}</span>
        )}
      </th>
      {measured ? (
        <SummaryMeasuredCells brand={brand} measured={measured} />
      ) : (
        <td colSpan={UNMEASURED_COLUMNS} className="py-2 pr-2 font-bold text-ink-2">
          {describeMissingPosts(brand)}
        </td>
      )}
      <SummaryUgcCell ugc={ugc} />
      <td className="py-2 pr-2">
        {describeSample(brand)}
        {showsReadPeriod && measured && <SummaryReadPeriod measured={measured} />}
      </td>
    </tr>
  )
}
