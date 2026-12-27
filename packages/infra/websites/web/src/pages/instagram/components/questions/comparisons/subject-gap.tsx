import type { InstagramSubjectGap } from '@/api/models/instagram'
import { LibraryFilterButton } from '@/pages/instagram/components/questions/comparisons/library-filter-button'
import { QuestionSourceLink } from '@/pages/instagram/components/questions/question-source-link'
import { describeTypical } from '@/pages/instagram/utils/comparison-labels'
import {
  describeLibraryPosts,
  describeMentions,
  describeSourceCount,
} from '@/pages/instagram/utils/subject-labels'

type SubjectGapProps = {
  gap: InstagramSubjectGap
  libraryPosts: number
}

export function SubjectGap({ gap, libraryPosts }: SubjectGapProps) {
  const { subject, mentions, sources, offer, handledBy, typicalTimesNormal } = gap
  const pages = sources.filter(({ kind }) => kind === 'page')
  const postSources = sources.filter(({ kind }) => kind === 'post')

  return (
    <li className="grid min-w-0 gap-1 break-words rounded-3 bg-card p-3 shadow-1">
      <p className="font-bold text-ink">{subject}</p>
      <p>
        Procura: {describeMentions(mentions)} em {describeSourceCount(sources.length)}
      </p>
      {pages.map((page) => (
        <p key={page.reference}>
          <QuestionSourceLink url={page.reference} label="ver página" />{' '}
          {describeMentions(page.mentions)}
        </p>
      ))}
      <LibraryFilterButton
        codes={postSources.map(({ reference }) => reference)}
        about={`comentários sobre ${subject}`}
      />
      <p>
        Oferta: {offer.length} de {describeLibraryPosts(libraryPosts)}
      </p>
      <p>
        Quem já trata:{' '}
        {handledBy.map((account) => `@${account}`).join(', ') || 'nenhuma conta do acervo'}
      </p>
      <p>Resultado típico: {describeTypical(typicalTimesNormal)}</p>
      <LibraryFilterButton codes={offer} about={subject} />
    </li>
  )
}
