import type { YoutubeCreator } from '@/api/models/youtube-research'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { CreatorCounts } from '@/pages/youtube/components/chapters/creators/creator-counts'
import { countByCountry, countBySubscribers, countByType } from '@/pages/youtube/utils/creator-summary'

export function CreatorProfileCounts({ creators }: { creators: YoutubeCreator[] }) {
  const total = formatNumber(creators.length)
  const unchecked = formatNumber(creators.filter(({ subscribers }) => subscribers === null).length)
  const withType = formatNumber(creators.filter(({ type }) => type !== null).length)
  const withCountry = formatNumber(creators.filter(({ country }) => country !== null).length)

  return (
    <div className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr))]">
      <CreatorCounts
        title="Inscritos"
        caveat={`${unchecked} de ${total} canais sem inscritos conferidos`}
        counts={countBySubscribers(creators)}
      />
      <CreatorCounts
        title="Tipo de criador"
        caveat={`só os ${withType} com tipo definido · classificado por IA`}
        counts={countByType(creators)}
      />
      <CreatorCounts
        title="País"
        caveat={`conhecido em só ${withCountry} de ${total} canais`}
        counts={countByCountry(creators)}
      />
    </div>
  )
}
