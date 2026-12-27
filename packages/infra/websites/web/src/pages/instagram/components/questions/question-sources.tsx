import type { InstagramAnswerSources } from '@/api/models/instagram'
import { AnswerPostList } from '@/pages/instagram/components/questions/answer-post-list'
import { QuestionSourceAccounts } from '@/pages/instagram/components/questions/question-source-accounts'
import { QuestionSourceFact } from '@/pages/instagram/components/questions/question-source-fact'
import { countSources } from '@/pages/instagram/utils/answer-sources'

type QuestionSourcesProps = {
  sources: InstagramAnswerSources
}

export function QuestionSources({ sources }: QuestionSourcesProps) {
  if (countSources(sources) === 0) return null

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-2">
      <p className="text-[12.5px] font-bold">Fontes</p>
      {sources.posts.length > 0 && <AnswerPostList posts={sources.posts} />}
      {sources.facts.length > 0 && (
        <ul className="grid grid-cols-2 gap-2 max-md:grid-cols-[minmax(0,1fr)]">
          {sources.facts.map((fact) => (
            <QuestionSourceFact key={fact.id} fact={fact} />
          ))}
        </ul>
      )}
      <QuestionSourceAccounts sources={sources} />
    </div>
  )
}
