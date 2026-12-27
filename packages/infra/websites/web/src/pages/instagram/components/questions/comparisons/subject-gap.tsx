import type { InstagramSubjectGap } from '@/api/models/instagram'
import { LibraryFilterButton } from '@/pages/instagram/components/questions/comparisons/library-filter-button'
import { QuestionSourceLink } from '@/pages/instagram/components/questions/question-source-link'
import { describeTypical } from '@/pages/instagram/utils/comparison-labels'
import {
  buildPostLink,
  describeHandledBy,
  describeLibraryPosts,
  describeMentions,
  describeSourceCount,
} from '@/pages/instagram/utils/subject-labels'

type SubjectGapProps = {
  gap: InstagramSubjectGap
  libraryPosts: number
}

export function SubjectGap({ gap, libraryPosts }: SubjectGapProps) {
  const { subject, mentions, sources, offer, typicalTimesNormal } = gap
  const postCodes = sources.filter(({ kind }) => kind === 'post').map(({ reference }) => reference)

  return (
    <li className="grid min-w-0 gap-1 break-words rounded-3 bg-card p-3 shadow-1">
      <p className="font-bold text-ink">{subject}</p>
      <p>
        Procura: {describeMentions(mentions)} em {describeSourceCount(sources.length)}
      </p>
      {sources.map(({ kind, reference, mentions }) => (
        <p key={reference}>
          <QuestionSourceLink
            url={kind === 'page' ? reference : buildPostLink(reference)}
            label={kind === 'page' ? 'ver página' : 'ver post'}
          />{' '}
          {describeMentions(mentions)}
        </p>
      ))}
      <LibraryFilterButton
        codes={postCodes}
        about={`comentários sobre ${subject}`}
      />
      <p>
        Oferta: {offer.length} de {describeLibraryPosts(libraryPosts)}
      </p>
      <p>Quem já trata: {describeHandledBy(gap)}</p>
      <p>Resultado típico: {describeTypical(typicalTimesNormal)}</p>
      <LibraryFilterButton codes={offer} about={subject} />
    </li>
  )
}
