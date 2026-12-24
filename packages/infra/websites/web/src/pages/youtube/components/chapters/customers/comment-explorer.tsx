import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { CommentDialogButtons } from '@/pages/youtube/components/chapters/customers/comment-dialog-buttons'
import { CommentList } from '@/pages/youtube/components/chapters/customers/comment-list'
import { QuestionTopicsTable } from '@/pages/youtube/components/chapters/customers/question-topics-table'
import type { StudyResearch } from '@/pages/youtube/utils/chapters'

const VISIBLE_QUESTIONS = 5

export function CommentExplorer({ research }: { research: StudyResearch }) {
  const { comments, sample } = research
  const questions = comments.filter((comment) => comment.kind === 'question')

  return (
    <div role="group" aria-label="Comentários lidos" className="grid grid-cols-[minmax(0,1fr)] gap-3 rounded-3 bg-card p-3 shadow-1">
      <header className="flex flex-wrap items-baseline gap-x-2">
        <h4 className="text-[13px] font-bold">Comentários lidos</h4>
        <p className="text-[12px] text-ink-3">
          sem nome de quem escreveu · {formatNumber(sample.commentsAnalyzed)} analisados em {formatNumber(sample.commentedVideos)} vídeos
        </p>
      </header>
      {questions.length === 0 ? (
        <p className="text-[13px] text-ink-3">Nenhuma pergunta nos comentários.</p>
      ) : (
        <>
          <p className="text-[12px] text-ink-3">{formatNumber(questions.length)} perguntas · assunto classificado por IA</p>
          <QuestionTopicsTable questions={questions} />
          <h4 className="text-[13px] font-bold">Perguntas mais curtidas</h4>
          <CommentList comments={questions.slice(0, VISIBLE_QUESTIONS)} />
        </>
      )}
      {comments.length > 0 && <CommentDialogButtons comments={comments} />}
    </div>
  )
}
