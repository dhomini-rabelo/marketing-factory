import type { YoutubeCompetitor, YoutubeResearch } from '@/api/models/youtube-research'
import { formatCount } from '@/pages/seo/utils/format-count'
import { OverviewSection } from '@/pages/seo/components/overview/overview-section'
import { KindCards } from '@/pages/youtube/components/competitor/kind-cards'
import { CommentList } from '@/pages/youtube/components/overview/audience-questions/comment-list'
import { COMMENT_KIND_LABELS } from '@/pages/youtube/utils/youtube-labels'

type CommentsSectionProps = {
  competitor: YoutubeCompetitor
  research: YoutubeResearch
}

export function CommentsSection({ competitor, research }: CommentsSectionProps) {
  const comments = research.comments.filter((comment) => comment.brand === competitor.name)
  const videoCount = new Set(comments.map((comment) => comment.videoId)).size
  const note =
    comments.length === 0
      ? 'nada coletado'
      : `${formatCount(comments.length, 'comentário', 'comentários')} em ${formatCount(videoCount, 'vídeo', 'vídeos')}, sem o nome de quem escreveu`

  return (
    <OverviewSection position={6} title="Comentários sobre a marca" note={note}>
      {comments.length === 0 ? (
        <p className="border-t border-line px-4 py-3 text-[13px] text-ink-3">
          Nenhum comentário coletado sobre esta marca. Isso não quer dizer que o público não fale dela.
        </p>
      ) : (
        <>
          <p className="border-t border-line px-4 py-2 text-[12.5px] text-ink-2">
            Só parte dos vídeos teve os comentários lidos. O tipo de cada comentário foi classificado por inteligência artificial.
          </p>
          <KindCards
            items={comments}
            labels={COMMENT_KIND_LABELS}
            seeAllLabel="ver todos"
            dialogTitle={`Comentários sobre ${competitor.name}`}
            renderList={(items) => (
              <CommentList comments={items} competitorNames={[competitor.name]} isGroupedByBrandAndKind />
            )}
          />
        </>
      )}
    </OverviewSection>
  )
}
