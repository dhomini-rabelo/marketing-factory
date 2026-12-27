import type { InstagramAnswer } from '@/api/models/instagram'
import { describeAnswerStep } from '@/pages/instagram/utils/answer-labels'

type QuestionGapsProps = {
  gaps: InstagramAnswer['unanswered']
}

export function QuestionGaps({ gaps }: QuestionGapsProps) {
  if (gaps.length === 0) return null

  return (
    <div className="grid gap-1 text-[12.5px]">
      <p className="font-bold">O que não deu para saber</p>
      <ul className="grid gap-0.5">
        {gaps.map((gap, position) => (
          <li key={position}>
            {gap.item}
            <span className="text-ink-3">
              {` · motivo: ${gap.reason} · ${describeAnswerStep(gap.step)}`}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
