import type { YoutubeThirdPartyVideo } from '@/api/models/youtube-research'
import { formatCount } from '@/pages/seo/utils/format-count'
import { SponsoredBrandRow } from '@/pages/youtube/components/chapters/creators/sponsored-brand-row'
import { DataTable } from '@/pages/youtube/components/study/data-table'
import { groupSponsoredVideos } from '@/pages/youtube/utils/creator-summary'

export function Sponsorship({ videos }: { videos: YoutubeThirdPartyVideo[] }) {
  const brands = groupSponsoredVideos(videos)
  const sponsoredCount = brands.reduce((total, brand) => total + brand.videos.length, 0)

  return (
    <div role="group" aria-label="Publicidade declarada" className="grid grid-cols-[minmax(0,1fr)] gap-2 rounded-3 bg-card p-3 shadow-1">
      <header className="flex flex-wrap items-baseline gap-x-2">
        <h4 className="text-[13px] font-bold">Publicidade declarada</h4>
        <p className="text-[12px] text-ink-3">
          {formatCount(sponsoredCount, 'vídeo', 'vídeos')}, por marca · é o mínimo: o que saiu sem aviso ficou fora
        </p>
      </header>
      {brands.length === 0 ? (
        <p className="text-[13px] text-ink-3">Nenhum vídeo com publicidade declarada na amostra.</p>
      ) : (
        <DataTable label="Publicidade por marca" columns={['Marca', 'Vídeos', 'Onde']}>
          {brands.map(({ brand, videos: sponsored }) => (
            <SponsoredBrandRow key={brand} brand={brand} videos={sponsored} />
          ))}
        </DataTable>
      )}
    </div>
  )
}
