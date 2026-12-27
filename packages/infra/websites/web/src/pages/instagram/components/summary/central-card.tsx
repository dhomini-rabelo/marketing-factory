import { InstagramAnswerState, type InstagramAnswer } from '@/api/models/instagram'
import type { CentralQuestion } from '@/pages/instagram/utils/central-questions'
import { scrollToSection } from '@/pages/instagram/utils/scroll-to-section'
import { CERTAINTY_LABELS } from '@/pages/instagram/utils/answer-labels'
import { MARKET_LABELS } from '@/pages/instagram/utils/external-page-labels'
import { describeSample } from '@/pages/instagram/utils/summary-labels'

type CentralCardProps = {
  position: number
  central: CentralQuestion
  answer: InstagramAnswer | undefined
}

export function CentralCard({ position, central, answer }: CentralCardProps) {
  const isAnswered = answer !== undefined && answer.state !== InstagramAnswerState.UNANSWERED
  const missingText = answer ? `sem resposta: ${answer.unanswered[0]?.reason}` : 'ainda sem resposta no app'
  const targetId = isAnswered ? `pergunta-${central.id}` : central.chapter.id

  return (
    <li className="grid grid-cols-[24px_minmax(0,1fr)] gap-2 rounded-3 bg-card p-3.5 shadow-1">
      <span className="font-brand text-[18px] font-extrabold text-brand">{position}</span>
      <div className="grid gap-1.5">
        <p className="text-[12.5px] font-semibold text-ink-3">{central.question}</p>
        {isAnswered ? (
          <>
            <p className="text-[14.5px] font-semibold leading-snug">{answer.shortAnswer}</p>
            <p className="text-[12px] text-ink-2">
              <b className="text-ink">{answer.answers.map(({ market }) => MARKET_LABELS[market]).join(' · ')}</b>
              {answer.certainty && ` · ${CERTAINTY_LABELS[answer.certainty.level]}`}
              {answer.state === InstagramAnswerState.PARTIAL && ' · resposta parcial'}
              {` · amostra: ${describeSample(answer.sources)}`}
            </p>
          </>
        ) : (
          <p className="text-[13px] text-ink-2">{missingText}</p>
        )}
        <p className="flex flex-wrap items-center gap-x-2 text-[12px] text-ink-2">
          <span>ver no capítulo:</span>
          <button type="button" className="font-bold text-brand" onClick={() => scrollToSection(targetId)}>
            {central.chapter.label}
          </button>
        </p>
      </div>
    </li>
  )
}
