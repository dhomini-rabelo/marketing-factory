import type { InstagramAnswer } from '@/api/models/instagram'
import { QuestionGaps } from '@/pages/instagram/components/questions/question-gaps'
import { QuestionPatterns } from '@/pages/instagram/components/questions/question-patterns'
import { QuestionPostsButton } from '@/pages/instagram/components/questions/question-posts-button'
import { QuestionSources } from '@/pages/instagram/components/questions/question-sources'
import { VisualBlock } from '@/pages/instagram/components/questions/visuals/visual-block'
import { CERTAINTY_LABELS } from '@/pages/instagram/utils/answer-labels'
import { countSources } from '@/pages/instagram/utils/answer-sources'
import { MARKET_LABELS } from '@/pages/instagram/utils/external-page-labels'

type QuestionAnswerProps = {
  answer: InstagramAnswer
}

export function QuestionAnswer({ answer }: QuestionAnswerProps) {
  const { certainty } = answer
  const hasSingleSource = countSources(answer.sources) === 1

  return (
    <div className="grid w-full min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-3 pt-1">
      {answer.answers.map(({ market, text }) => (
        <div key={`${market}-${text}`} className="border-l-4 border-brand pl-3">
          <p className="text-[11px] font-bold uppercase text-ink-3">{MARKET_LABELS[market]}</p>
          <p className="text-[15px] font-semibold leading-snug">{text}</p>
        </div>
      ))}
      {certainty && (
        <p className="text-[12.5px] text-ink-2">
          <b className="inline-block text-ink first-letter:uppercase">
            {CERTAINTY_LABELS[certainty.level]}.
          </b>{' '}
          {certainty.reason}
          {hasSingleSource && <span className="ml-1.5 font-bold">citado por uma fonte</span>}
        </p>
      )}
      <QuestionGaps gaps={answer.unanswered} />
      {answer.visuals.map((visual) => (
        <VisualBlock key={visual.title} visual={visual} sources={answer.sources} />
      ))}
      <QuestionPatterns answer={answer} />
      <QuestionSources sources={answer.sources} />
      <QuestionPostsButton answer={answer} />
    </div>
  )
}
