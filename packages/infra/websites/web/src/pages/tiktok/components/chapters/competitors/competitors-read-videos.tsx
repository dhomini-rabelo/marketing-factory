import { isUnconfirmedAccount } from '@/pages/tiktok/utils/name-brand'
import { ReadNote } from '@/pages/tiktok/components/shared/read-note'
import type { BrandReading } from '@/pages/tiktok/utils/brand-readings'
import { UNCONFIRMED_ACCOUNT } from '@/pages/tiktok/utils/describe-readings'
import { formatCount, formatNumber } from '@/pages/tiktok/utils/number-format'
import type { ProfileReading } from '@/pages/tiktok/utils/profile-reading'

type CompetitorsReadVideosProps = { brand: BrandReading; reading: ProfileReading }

function describeLoadedVideos(loaded: number, total: number | undefined): string {
  if (total === undefined) return formatCount(loaded, 'vídeo carregado', 'vídeos carregados')

  return `${formatNumber(loaded)} de ${formatCount(total, 'vídeo carregado', 'vídeos carregados')}`
}

export function CompetitorsReadVideos({ brand, reading }: CompetitorsReadVideosProps) {
  return (
    <ReadNote readDays={[reading.readDay]}>
      {describeLoadedVideos(reading.posts.length, brand.profile?.videoTotal)} de @
      {brand.profile?.account}
      {isUnconfirmedAccount(brand) && <b className="text-ink"> · {UNCONFIRMED_ACCOUNT}</b>}
    </ReadNote>
  )
}
