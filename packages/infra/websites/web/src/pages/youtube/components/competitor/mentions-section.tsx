import type { YoutubeCompetitor, YoutubeResearch, YoutubeTone } from '@/api/models/youtube-research'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { ValueBar } from '@/pages/seo/components/seo-tab/value-bar'
import { DetailSection } from '@/pages/youtube/components/competitor/detail-section'
import { MentionTable, TONE_LABELS } from '@/pages/youtube/components/competitor/mention-table'
import { readMentionVideos } from '@/pages/youtube/components/competitor/mention-videos'
import { ListDialogButton } from '@/pages/youtube/components/overview/detail-lists/list-dialog-button'
import { MAX_VISIBLE_VIDEOS } from '@/pages/youtube/utils/competitor-videos'

const TONES: YoutubeTone[] = ['positive', 'neutral', 'mixed', 'negative']

type MentionsSectionProps = {
  competitor: YoutubeCompetitor
  research: YoutubeResearch
}

export function MentionsSection({ competitor, research }: MentionsSectionProps) {
  const mentions = readMentionVideos(research.videos, competitor.name)
  const { videos, portuguese, withCriticism } = competitor.mentions
  const title = 'Vídeos de outros canais que citam a marca'

  return (
    <DetailSection
      position={4}
      title={title}
      note={`${formatNumber(videos)} vídeos · ${formatNumber(portuguese)} em português · ${formatNumber(withCriticism)} com alguma crítica`}
    >
      <p className="border-t border-line px-4 py-2 text-[12.5px] text-ink-2">
        Os vídeos vieram de buscas: as contagens são da amostra, não do YouTube inteiro. Tipo e tom foram classificados por
        inteligência artificial.
      </p>
      {mentions.length === 0 ? (
        <p className="border-t border-line px-4 py-3 text-[13px] text-ink-3">Nenhum vídeo da amostra cita esta marca.</p>
      ) : (
        <>
          <ul aria-label="Tom dos vídeos" className="grid grid-cols-2 gap-4 border-t border-line px-4 py-2.5 lg:grid-cols-4">
            {TONES.map((tone) => (
              <li key={tone} className="grid gap-1 text-[12.5px]">
                <span>
                  <b className="mr-1.5 text-[18px] tabular-nums">{formatNumber(competitor.mentions[tone])}</b>
                  {TONE_LABELS[tone]}
                </span>
                <ValueBar value={competitor.mentions[tone]} max={videos} />
              </li>
            ))}
          </ul>
          <MentionTable mentions={mentions.slice(0, MAX_VISIBLE_VIDEOS)} creators={research.creators} />
          {mentions.length > MAX_VISIBLE_VIDEOS && (
            <div className="border-t border-line px-4 py-2">
              <ListDialogButton label={`ver todos (${formatNumber(mentions.length)})`} title={`${title}: ${competitor.name}`}>
                <MentionTable mentions={mentions} creators={research.creators} />
              </ListDialogButton>
            </div>
          )}
        </>
      )}
    </DetailSection>
  )
}
