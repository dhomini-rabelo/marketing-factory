import type { ResearchNote, YoutubeThirdPartyVideo } from '@/api/models/youtube-research'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { formatCount } from '@/pages/seo/utils/format-count'
import { BlockPart } from '@/pages/youtube/components/overview/detail-lists/block-part'
import { ExternalLink } from '@/pages/youtube/components/external-link'
import { ResearchNotes } from '@/pages/youtube/components/research-notes'
import { groupSponsoredVideos } from '@/pages/youtube/utils/creator-summary'
import { formatBrand } from '@/pages/youtube/utils/format-brand'
import { buildVideoUrl } from '@/pages/youtube/utils/format-youtube-values'

type SponsorshipProps = {
  notes: ResearchNote[]
  videos: YoutubeThirdPartyVideo[]
  competitorNames: string[]
}

function describesReportTable({ body }: ResearchNote): boolean {
  return body.some(({ text }) => text.includes('A tabela mostra'))
}

export function Sponsorship({ notes, videos, competitorNames }: SponsorshipProps) {
  const brands = groupSponsoredVideos(videos)
  const sponsoredVideos = brands.reduce((total, brand) => total + brand.videos.length, 0)

  return (
    <BlockPart title="Publicidade e links de comissão" note="é o mínimo: link sem aviso ficou fora">
      <div className="px-4 pb-4">
        <ResearchNotes notes={notes.filter((note) => !describesReportTable(note))} className="pb-2" />
        {brands.length === 0 ? (
          <p className="text-[13px] text-ink-3">Nenhum vídeo com publicidade declarada na amostra.</p>
        ) : (
          <table className="w-full table-fixed border-collapse text-left text-[13px]">
            <caption className="py-1 text-left text-[12.5px] font-semibold">
              Publicidade declarada em {formatCount(sponsoredVideos, 'vídeo', 'vídeos')}, por marca
            </caption>
            <thead>
              <tr className="text-[11.5px] text-ink-3">
                <th className="w-[20%] py-1 font-semibold">Marca</th>
                <th className="w-[9%] py-1 font-semibold">Vídeos</th>
                <th className="py-1 font-semibold">Onde</th>
              </tr>
            </thead>
            <tbody>
              {brands.map(({ brand, videos: sponsored }) => (
                <tr key={brand} className="border-t border-line align-top [overflow-wrap:anywhere]">
                  <td className="py-1.5 pr-3 font-bold">{formatBrand(brand, competitorNames)}</td>
                  <td className="py-1.5 pr-3 tabular-nums">{formatNumber(sponsored.length)}</td>
                  <td className="py-1.5">
                    <ul className="grid gap-0.5">
                      {sponsored.map((video) => (
                        <li key={video.id}>
                          <ExternalLink href={buildVideoUrl(video.id)}>{video.title}</ExternalLink>
                          <span className="text-[11.5px] text-ink-3">
                            {' '}
                            · {video.channelName} · {formatNumber(video.views)} visualizações
                          </span>
                        </li>
                      ))}
                    </ul>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </BlockPart>
  )
}
