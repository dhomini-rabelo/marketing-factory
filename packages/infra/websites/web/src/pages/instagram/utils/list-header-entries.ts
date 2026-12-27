import type { Competitor } from '@/api/models/competitor'
import {
  InstagramAnswerState,
  type InstagramAnswer,
  type InstagramCollectedLinks,
  type InstagramCollectionProgress,
  type InstagramLibrary,
} from '@/api/models/instagram'
import { formatAmount, formatDate } from './format'
import {
  countCreatorsByLanguage,
  countLibrary,
  countMeasuredCompetitors,
  NO_CONFIRMED_COMPETITOR,
} from './library-counts'
import { RESEARCH_QUESTION_COUNT } from './research-questions'

const NO_CLASSIFIED_CREATOR = 'não medido: nenhuma conta foi classificada como criador nesta coleta'

type HeaderEntriesInput = {
  progress: InstagramCollectionProgress
  library: InstagramLibrary
  links: InstagramCollectedLinks
  competitors: Competitor[]
  answers: InstagramAnswer[]
}

function describeCompetitors({ library, links, competitors }: HeaderEntriesInput): string {
  const counts = countMeasuredCompetitors({
    competitors,
    profiles: links.profiles,
    posts: library.posts,
  })

  return counts === null
    ? `concorrentes: ${NO_CONFIRMED_COMPETITOR}`
    : `${counts.measured} de ${counts.total} concorrentes com posts medidos`
}

function describeCreators(library: InstagramLibrary): string {
  const counts = countCreatorsByLanguage(library.posts)
  if (counts === null) return `criadores por idioma: ${NO_CLASSIFIED_CREATOR}`
  const parts = [
    `${counts.portuguese} em português`,
    `${counts.english} em inglês`,
    ...(counts.other > 0 ? [`${counts.other} em outro idioma`] : []),
    ...(counts.unmeasured > 0 ? [`${counts.unmeasured} sem idioma medido`] : []),
  ]

  return `criadores por idioma: ${parts.join(', ')}`
}

export function listHeaderEntries(input: HeaderEntriesInput): string[] {
  const { progress, library } = input
  const counts = countLibrary(library)
  const answeredCount = input.answers.filter(
    ({ state }) => state !== InstagramAnswerState.UNANSWERED,
  ).length

  return [
    describeCompetitors(input),
    `${formatAmount({ value: counts.posts, singular: 'post', plural: 'posts' })} no acervo`,
    formatAmount({ value: counts.watchedVideos, singular: 'vídeo visto', plural: 'vídeos vistos' }),
    `${counts.themesWithPosts} de ${counts.themes} temas com post`,
    `${counts.portuguese} em português`,
    `${counts.english} em inglês`,
    `${progress.posts.discarded} fora do acervo`,
    describeCreators(library),
    formatAmount({
      value: progress.pages.external.used,
      singular: 'página fora do Instagram',
      plural: 'páginas fora do Instagram',
    }),
    `${answeredCount} de ${RESEARCH_QUESTION_COUNT} perguntas com resposta`,
    ...(counts.latestReadAt ? [`lido em ${formatDate(counts.latestReadAt)}`] : []),
  ]
}
