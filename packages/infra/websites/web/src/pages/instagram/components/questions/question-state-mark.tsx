import type { InstagramAnswerState } from '@/api/models/instagram'
import { STATE_MARKS } from '@/pages/instagram/utils/answer-labels'

type QuestionStateMarkProps = {
  state: InstagramAnswerState
}

export function QuestionStateMark({ state }: QuestionStateMarkProps) {
  const label = STATE_MARKS[state]

  if (!label) return null

  return (
    <span className="inline-block justify-self-start whitespace-nowrap rounded-full border border-attention bg-card px-2 py-0.5 text-[10.5px] font-bold text-attention">
      {label}
    </span>
  )
}
