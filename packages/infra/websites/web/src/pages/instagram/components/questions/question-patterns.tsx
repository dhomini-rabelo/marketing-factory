import type { InstagramAnswer } from '@/api/models/instagram'

type QuestionPatternsProps = {
  answer: InstagramAnswer
}

export function QuestionPatterns({ answer }: QuestionPatternsProps) {
  if (answer.patterns.length === 0) return null

  return (
    <div className="grid gap-1 text-[12.5px]">
      <p className="font-bold">Padrões</p>
      <ul className="grid gap-1">
        {answer.patterns.map((pattern) => {
          const count = answer.counts.find(({ id }) => id === pattern.countId)

          return (
            <li key={pattern.title} className="border-l-4 border-line pl-3">
              <b>{pattern.title}</b>
              {count && <span className="ml-1.5 text-ink-3">{`${count.value} de ${count.of}`}</span>}
              {pattern.detail && <p className="text-ink-2">{pattern.detail}</p>}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
