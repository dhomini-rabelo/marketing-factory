import type { InstagramSubjectGap, InstagramSubjectMissing } from '@/api/models/instagram'
import { formatAmount } from './format'

export const NO_GAP = 'Nenhum espaço vazio com evidência suficiente.'

const MINIMUM_LIBRARY_POSTS = 20

export type LibraryAnnotation = {
  libraryPosts: number
  classifiedPosts: number
}

export function describeMentions(mentions: number): string {
  return formatAmount({ value: mentions, singular: 'menção', plural: 'menções' })
}

export function describeSourceCount(sources: number): string {
  return formatAmount({ value: sources, singular: 'fonte', plural: 'fontes' })
}

export function describeLibraryPosts(posts: number): string {
  return `${formatAmount({ value: posts, singular: 'post', plural: 'posts' })} do acervo`
}

export function describeHandledBy({ handledBy, offer }: InstagramSubjectGap): string {
  if (handledBy.length > 0) return handledBy.map((account) => `@${account}`).join(', ')
  return offer.length > 0 ? 'conta não identificada' : 'nenhuma conta do acervo'
}

export function buildPostLink(code: string): string {
  return `https://www.instagram.com/p/${code}/`
}

export function describeAnnotation({ libraryPosts, classifiedPosts }: LibraryAnnotation): string {
  return `${classifiedPosts} de ${describeLibraryPosts(libraryPosts)} com assunto anotado`
}

function describeUnmeasuredOffer({ libraryPosts, classifiedPosts }: LibraryAnnotation): string {
  const unclassified = libraryPosts - classifiedPosts
  if (unclassified > 0) return `falta anotar o assunto de ${describeLibraryPosts(unclassified)}`
  return `o acervo tem menos de ${MINIMUM_LIBRARY_POSTS} posts`
}

const MISSING_DESCRIPTIONS: Record<
  InstagramSubjectMissing,
  (gap: InstagramSubjectGap, annotation: LibraryAnnotation) => string
> = {
  mentions: ({ mentions }) => `tem ${describeMentions(mentions)}, são precisas 5`,
  sources: ({ sources }) => `tem ${describeSourceCount(sources.length)}, são precisas 2`,
  'offer-too-large': () => 'aparece em mais de 5% do acervo',
  'offer-not-measured': (_gap, annotation) => describeUnmeasuredOffer(annotation),
}

export function describeMissingEvidence(
  gap: InstagramSubjectGap,
  annotation: LibraryAnnotation,
): string {
  return gap.missing.map((missing) => MISSING_DESCRIPTIONS[missing](gap, annotation)).join('; ')
}
