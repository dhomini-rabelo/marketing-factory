import { formatCalendarDate, formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { OverviewSection } from '@/pages/seo/components/overview/overview-section'
import { BlockPart } from '@/pages/youtube/components/overview/detail-lists/block-part'
import { ResearchNotes } from '@/pages/youtube/components/research-notes'
import { TextSegments } from '@/pages/youtube/components/text-segments'
import type { YoutubeBlockProps } from '@/pages/youtube/utils/youtube-block'

export function LimitsBlock({ research }: YoutubeBlockProps) {
  const { notes, sample, collectedAt } = research
  const sampleCounts = [
    { label: 'buscas feitas', value: sample.searches },
    { label: 'consultas de sugestão', value: sample.suggestionQueries },
    { label: 'vídeos lidos', value: sample.videosRead },
    { label: 'vídeos do tema', value: sample.videosOnTopic },
    { label: 'analisados com a fala transcrita', value: sample.videosWithTranscript },
    { label: 'vídeos dos canais oficiais', value: sample.officialVideos },
    { label: 'comentários analisados', value: sample.commentsAnalyzed },
    { label: 'vídeos com comentários lidos', value: sample.commentedVideos },
    { label: 'criadores avaliados a fundo', value: sample.creatorsEvaluated },
  ]

  return (
    <OverviewSection position={11} title="Limites" note="o que esta pesquisa não responde e de onde saíram os números">
      <BlockPart title="O que não dá para saber">
        {notes.limits.length === 0 ? (
          <p className="px-4 pb-3 text-[13px] text-ink-3">Nenhum limite registrado na pesquisa.</p>
        ) : (
          <ul className="grid grid-cols-2 gap-x-8 gap-y-2 px-4 pb-4 text-[12.5px] leading-normal text-ink-2">
            {notes.limits.map((limit, index) => (
              <li key={index}>
                {limit.title && <b className="block font-semibold text-ink">{limit.title}</b>}
                <TextSegments segments={limit.body} />
              </li>
            ))}
          </ul>
        )}
      </BlockPart>
      <BlockPart title="Tamanho da amostra" note={`coletada em ${formatCalendarDate(collectedAt)}`}>
        <dl className="grid grid-cols-5 gap-3 px-4 pb-3">
          {sampleCounts.map(({ label, value }) => (
            <div key={label} className="flex flex-col-reverse justify-end rounded-2 border border-line p-2.5">
              <dt className="text-[12px] text-ink-3">{label}</dt>
              <dd className="text-xl font-bold tabular-nums">{formatNumber(value)}</dd>
            </div>
          ))}
        </dl>
        <ResearchNotes notes={notes.method} className="px-4 pb-4" />
      </BlockPart>
    </OverviewSection>
  )
}
