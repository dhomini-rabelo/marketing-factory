import type { YoutubeCommentKind } from '@/api/models/youtube-research'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { OverviewSection } from '@/pages/seo/components/overview/overview-section'
import { CommentList } from '@/pages/youtube/components/overview/audience-questions/comment-list'
import { QuestionTopicsTable } from '@/pages/youtube/components/overview/audience-questions/question-topics-table'
import { BlockPart } from '@/pages/youtube/components/overview/detail-lists/block-part'
import { ListDialogButton } from '@/pages/youtube/components/overview/detail-lists/list-dialog-button'
import { ResearchNotes } from '@/pages/youtube/components/research-notes'
import { COMMENT_KIND_LABELS } from '@/pages/youtube/utils/youtube-labels'
import type { YoutubeBlockProps } from '@/pages/youtube/utils/youtube-block'

const VISIBLE_QUESTIONS = 6
const OTHER_KINDS: YoutubeCommentKind[] = ['usage', 'praise', 'request', 'objection', 'criticism']

export function AudienceQuestionsBlock({ research }: YoutubeBlockProps) {
  const { comments, notes, sample } = research
  const questions = comments.filter((comment) => comment.kind === 'question')
  const competitorNames = research.competitors.map((competitor) => competitor.name)

  return (
    <OverviewSection
      position={9}
      title="O que o público pergunta"
      note={`comentários sem nome de quem escreveu · ${formatNumber(sample.commentsAnalyzed)} analisados em ${formatNumber(sample.commentedVideos)} vídeos`}
    >
      <BlockPart title="Perguntas por assunto" note={`${formatNumber(questions.length)} perguntas · assunto classificado por IA`}>
        {questions.length === 0 ? (
          <p className="px-4 pb-3 text-[13px] text-ink-3">Nenhuma pergunta nos comentários.</p>
        ) : (
          <QuestionTopicsTable questions={questions} competitorNames={competitorNames} />
        )}
      </BlockPart>
      {questions.length > 0 && (
        <BlockPart title="Perguntas mais curtidas">
          <div className="px-4 pb-3">
            <CommentList comments={questions.slice(0, VISIBLE_QUESTIONS)} competitorNames={competitorNames} />
          </div>
        </BlockPart>
      )}
      {comments.length > 0 && (
        <BlockPart title="Todos os comentários aproveitados">
          <div className="flex flex-wrap gap-x-5 gap-y-1 px-4 pb-3">
            {OTHER_KINDS.map((kind) => {
              const ofKind = comments.filter((comment) => comment.kind === kind)
              const label = COMMENT_KIND_LABELS[kind]
              return (
                ofKind.length > 0 && (
                  <ListDialogButton key={kind} label={`${label} (${formatNumber(ofKind.length)})`} title={label}>
                    <CommentList comments={ofKind} competitorNames={competitorNames} />
                  </ListDialogButton>
                )
              )
            })}
            <ListDialogButton label={`ver todos os ${formatNumber(comments.length)} comentários`} title="Todos os comentários">
              <CommentList comments={comments} competitorNames={competitorNames} />
            </ListDialogButton>
          </div>
        </BlockPart>
      )}
      {notes.questions.length > 0 && (
        <BlockPart title="Leitura das perguntas">
          <ResearchNotes notes={notes.questions} className="px-4 pb-4" />
        </BlockPart>
      )}
    </OverviewSection>
  )
}
