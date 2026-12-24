import type { YoutubeOutreach, YoutubeResearch } from '@/api/models/youtube-research'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { NotMeasured } from '@/pages/seo/components/overview/not-measured'
import { ExternalLink } from '@/pages/youtube/components/external-link'
import { TextSegments } from '@/pages/youtube/components/text-segments'
import { FIT_LABELS } from '@/pages/youtube/utils/creator-labels'
import { buildVideoUrl } from '@/pages/youtube/utils/format-youtube-values'

type OutreachTableProps = {
  entries: YoutubeOutreach[]
  research: YoutubeResearch
}

export function OutreachTable({ entries, research }: OutreachTableProps) {
  return (
    <table className="w-full table-fixed border-collapse text-left text-[13px]">
      <thead>
        <tr className="text-[11.5px] text-ink-3">
          <th className="w-9 py-1.5 pr-2 font-semibold">Nº</th>
          <th className="w-[17%] py-1.5 pr-3 font-semibold">Criador</th>
          <th className="w-[10%] py-1.5 pr-3 text-right font-semibold">Inscritos</th>
          <th className="w-[10%] py-1.5 pr-4 text-right font-semibold">Views típicas</th>
          <th className="w-[21%] py-1.5 pr-3 font-semibold">Vídeo que prova o encaixe</th>
          <th className="py-1.5 font-semibold">Por que procurar e cuidado</th>
        </tr>
      </thead>
      <tbody>
        {entries.map((entry) => {
          const creator = research.creators.find(({ channelId }) => channelId === entry.channelId)
          const proof = research.videos.find(({ id }) => id === entry.proofVideoId)

          return (
            <tr key={entry.order} className="border-t border-line align-top [overflow-wrap:anywhere]">
              <td className="py-2 pr-2 font-bold tabular-nums">{entry.order}</td>
              <td className="py-2 pr-3">
                {creator ? <ExternalLink href={creator.url}>{creator.name}</ExternalLink> : 'canal não encontrado'}
                <small className="block text-[11.5px] text-ink-3 first-letter:uppercase">
                  {creator?.fit == null ? 'encaixe não avaliado' : FIT_LABELS[creator.fit]}
                </small>
              </td>
              <td className="py-2 pr-3 text-right font-bold tabular-nums">
                {creator?.subscribers == null ? (
                  <NotMeasured label="não conferido" reason="O número de inscritos não pôde ser conferido." />
                ) : (
                  formatNumber(creator.subscribers)
                )}
              </td>
              <td className="py-2 pr-4 text-right font-bold tabular-nums">
                {creator?.typicalViews == null ? (
                  <NotMeasured reason="Canal sem lista de vídeos coletada." />
                ) : (
                  formatNumber(creator.typicalViews)
                )}
              </td>
              <td className="py-2 pr-3">
                <ExternalLink href={buildVideoUrl(entry.proofVideoId)}>{entry.proofLabel}</ExternalLink>
                {proof && <small className="block text-[11.5px] text-ink-3">{formatNumber(proof.views)} visualizações</small>}
              </td>
              <td className="py-2 text-[12.5px] leading-normal">
                {entry.reason && (
                  <p>
                    <TextSegments segments={entry.reason} />
                  </p>
                )}
                <p className="text-ink-2">
                  <b className="font-semibold text-attention">Cuidado: </b>
                  <TextSegments segments={entry.caution} />
                </p>
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
