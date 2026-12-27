import type { InstagramSubjectGap } from '@/api/models/instagram'
import { LibraryFilterButton } from '@/pages/instagram/components/questions/comparisons/library-filter-button'
import { QuestionSourceLink } from '@/pages/instagram/components/questions/question-source-link'
import { useCollectionLibrary } from '@/pages/instagram/hooks/use-collection-library'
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
  const { data } = useCollectionLibrary().state
  const libraryCodes = new Set(data?.posts.map(({ code }) => code))
  const pages = sources.filter(({ kind }) => kind === 'page')
  const postSources = sources.filter(({ kind }) => kind === 'post')
  const outsideLibrary = postSources.filter(({ reference }) => !libraryCodes.has(reference))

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
      {outsideLibrary.map((post) => (
        <p key={post.reference}>
          <QuestionSourceLink url={buildPostLink(post.reference)} label="ver post" />{' '}
          {describeMentions(post.mentions)}
        </p>
      ))}
      <LibraryFilterButton
        codes={postSources.map(({ reference }) => reference)}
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
