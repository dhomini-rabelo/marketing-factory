import { formatCount } from '@/pages/seo/utils/format-count'
import { SponsoredBrandRow } from '@/pages/youtube/components/chapters/creators/sponsored-brand-row'
import { CardPill } from '@/pages/youtube/components/study/card-pill'
import { DataTable } from '@/pages/youtube/components/study/data-table'
import type { LanguagePayers } from '@/pages/youtube/utils/creator-summary'
import { LANGUAGE_LABELS } from '@/pages/youtube/utils/youtube-labels'

export function LanguageSponsorship({ language, payers }: LanguagePayers) {
  const label = `Publicidade em ${LANGUAGE_LABELS[language]}`
  const videoCount = payers.reduce((total, payer) => total + payer.videos.length, 0)

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-2 rounded-3 bg-card p-3 shadow-1">
      <h5 className="text-[12.5px] font-semibold">
        <CardPill>{label}</CardPill>
        {` · ${formatCount(videoCount, 'vídeo', 'vídeos')}`}
      </h5>
      <DataTable label={label} columns={['Quem paga', 'Vídeos', 'Onde']}>
        {payers.map(({ brand, videos }) => (
          <SponsoredBrandRow key={brand} brand={brand} videos={videos} />
        ))}
      </DataTable>
    </div>
  )
}
