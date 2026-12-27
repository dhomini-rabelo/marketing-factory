import {
  InstagramAccountType,
  InstagramFormat,
  InstagramLanguage,
  type InstagramLibraryPost,
  type InstagramMeasuredNumber,
  InstagramTimesNormalMark,
  InstagramTimesNormalReason,
} from '@/api/models/instagram'
import { formatAmount, formatCount, formatDate, formatRatio, formatTimes } from './format'
import {
  describeVideoTabReason,
  TIMES_NORMAL_REASON_LABELS,
  VIEWS_PER_FOLLOWER_REASON_LABELS,
} from './reason-labels'

export type LabeledPost = Omit<InstagramLibraryPost, 'topics' | 'readCommentsCount'>

export type PostHeadline = {
  text: string
  source: string
  isQuote: boolean
}

export const NOT_MEASURED = 'não medido'
export const NOT_COMPARED = 'não comparado'
export const VIEWS_DIVERGENCE_NOTE = 'os dois números não batem; não usado em comparações'
export const WORD_BAIT_NOTE =
  'pede para comentar uma palavra em troca de algo: os comentários não medem conversa'

const CAPTION_LENGTH_LIMIT = 300
const FIRST_SENTENCE_LENGTH_LIMIT = 200
const SENTENCE_END = /[.!?…]$/
const SMALL_RATIO_LIMIT = 0.1
const SMALLEST_SHOWN_RATIO = 0.005
const HIDDEN_ACCOUNT = /@\(conta\)/g
const HIDDEN_ACCOUNT_LABEL = '[conta citada]'
const HYPOTHESIS_PREFIX = /^Hipótese:\s*/

export const LANGUAGE_LABELS: Record<InstagramLanguage, string> = {
  [InstagramLanguage.PORTUGUESE]: 'português',
  [InstagramLanguage.ENGLISH]: 'inglês',
  [InstagramLanguage.OTHER]: 'outro idioma',
}

export const ACCOUNT_TYPE_LABELS: Record<InstagramAccountType, string> = {
  [InstagramAccountType.BRAND]: 'marca',
  [InstagramAccountType.CREATOR]: 'criador',
  [InstagramAccountType.COMPANY]: 'empresa',
}

export const FORMAT_LABELS: Record<InstagramFormat, string> = {
  [InstagramFormat.VIDEO]: 'vídeo',
  [InstagramFormat.PHOTO]: 'foto',
  [InstagramFormat.CAROUSEL]: 'carrossel',
}

export const TIMES_NORMAL_MARK_LABELS: Record<InstagramTimesNormalMark, string> = {
  [InstagramTimesNormalMark.RECENT]: 'menos de 7 dias',
  [InstagramTimesNormalMark.PINNED]: 'fixado',
}

export function describeMissing(reason?: string | null): string {
  return reason ? `${NOT_MEASURED}: ${reason}` : NOT_MEASURED
}

export function describeNumber(value: number | null): string {
  return value === null ? NOT_MEASURED : formatCount(value)
}

export function describeMeasuredNumber({ value, reason }: InstagramMeasuredNumber): string {
  if (value !== null) return formatCount(value)
  return describeMissing(reason && describeVideoTabReason(reason))
}

export function describeAccount(post: LabeledPost): string {
  return post.account ? `@${post.account}` : 'conta não medida'
}

export function describeFollowers(post: LabeledPost): string {
  const { value } = post.followers
  if (value === null) return 'seguidores não medidos'
  return formatAmount({ value, singular: 'seguidor', plural: 'seguidores' })
}

export function describePostDate(post: LabeledPost): string {
  return formatDate(post.publishedAt)
}

export function describeViewsPerFollower(post: LabeledPost): string {
  const ratio = post.viewsPerFollower
  if (ratio === null) return NOT_MEASURED
  if (ratio >= SMALL_RATIO_LIMIT) return formatRatio(ratio)
  if (ratio < SMALLEST_SHOWN_RATIO) return 'menos de 0,01'
  return ratio.toLocaleString('pt-BR', { maximumFractionDigits: 2 })
}

export function describeViewsPerFollowerWithReason(post: LabeledPost): string {
  const reason = post.viewsPerFollowerReason
  if (post.viewsPerFollower !== null || !reason) return describeViewsPerFollower(post)
  return describeMissing(VIEWS_PER_FOLLOWER_REASON_LABELS[reason])
}

export function hasDivergentViews(post: LabeledPost): boolean {
  return post.timesNormalReason === InstagramTimesNormalReason.VIEWS_DIVERGE
}

export function describeTimesNormal(post: LabeledPost): string {
  if (hasDivergentViews(post)) {
    return `${NOT_COMPARED}: ${TIMES_NORMAL_REASON_LABELS[InstagramTimesNormalReason.VIEWS_DIVERGE]}`
  }
  return post.timesNormal === null ? NOT_MEASURED : formatTimes(post.timesNormal)
}

export function describeTimesNormalWithReason(post: LabeledPost): string {
  const reason = post.timesNormalReason
  if (post.timesNormal !== null || !reason || hasDivergentViews(post)) {
    return describeTimesNormal(post)
  }
  return describeMissing(TIMES_NORMAL_REASON_LABELS[reason])
}

export function describeMissingTimesNormal(posts: LabeledPost[]): string | null {
  const reasons = posts
    .filter((post) => post.timesNormal === null && !hasDivergentViews(post))
    .map((post) =>
      post.timesNormalReason
        ? TIMES_NORMAL_REASON_LABELS[post.timesNormalReason]
        : 'o motivo não foi registrado',
    )
  if (reasons.length === 0) return null
  const distinct = [...new Set(reasons)]
  const counted =
    distinct.length === 1
      ? distinct
      : distinct.map(
          (reason) => `em ${reasons.filter((other) => other === reason).length}, ${reason}`,
        )

  return `Vezes o normal não medido em ${reasons.length} de ${posts.length} posts: ${counted.join('; ')}.`
}

export function describeDivergentLoginViews(post: LabeledPost): string {
  const value = post.videoTabViews.value ?? 0
  return `na aba com login: ${formatAmount({ value, singular: 'visualização', plural: 'visualizações' })}`
}

export function describeLink(post: LabeledPost): string {
  return post.link.replace('https://www.', '').replace(/\/$/, '')
}

export function describeUnavailability(post: LabeledPost): string | null {
  return post.unavailableSince
    ? `post não disponível no Instagram, visto em ${formatDate(post.unavailableSince)}`
    : null
}

export function isVideo(post: LabeledPost): boolean {
  return post.format === InstagramFormat.VIDEO
}

export function isWatched(post: LabeledPost): boolean {
  return Boolean(post.claudeReading.opening)
}

export function isNotWatched(post: LabeledPost): boolean {
  return isVideo(post) && !isWatched(post)
}

export function showHiddenAccounts(text: string): string {
  return text.replace(HIDDEN_ACCOUNT, HIDDEN_ACCOUNT_LABEL)
}

function markCutText(text: string, limit: number): string {
  if ([...text].length < limit) return text
  return `${text.replace(/\s+\S*$/, '').replace(/[\s,;:]+$/, '')}…`
}

export function describeCaption(post: LabeledPost): string | null {
  const { caption } = post.facts
  if (!caption) return null
  const excerpt = [...caption].slice(0, CAPTION_LENGTH_LIMIT).join('')
  return showHiddenAccounts(markCutText(excerpt, CAPTION_LENGTH_LIMIT))
}

function describeFirstSentence(sentence: string): string {
  const complete = SENTENCE_END.test(sentence)
    ? sentence
    : markCutText(sentence, FIRST_SENTENCE_LENGTH_LIMIT)
  return showHiddenAccounts(complete)
}

export function describeHeadline(post: LabeledPost): PostHeadline | null {
  const { firstSentence, caption } = post.facts
  if (firstSentence) {
    const source = caption?.startsWith(firstSentence)
      ? 'primeira frase da legenda'
      : 'primeira frase'
    return { text: describeFirstSentence(firstSentence), source, isQuote: true }
  }
  const { opening } = post.claudeReading
  if (opening) return { text: opening, source: 'como começa, descrito pelo Claude', isQuote: false }
  const shownCaption = describeCaption(post)
  return shownCaption ? { text: shownCaption, source: 'começo da legenda', isQuote: true } : null
}

function hidePostCodes(text: string, codes: string[]): string {
  if (codes.length === 0) return text
  const anyCode = codes.join('|')
  return text
    .replace(new RegExp(` \\((?:${anyCode})\\)`, 'g'), '')
    .replace(new RegExp(`(?<![\\w-])(?:${anyCode})(?![\\w-])`, 'g'), 'outro post')
}

export function describeHypothesis(post: LabeledPost, codes: string[]): string | null {
  const written = post.claudeReading.whyItWorked?.replace(HYPOTHESIS_PREFIX, '')
  if (!written) return null
  const hypothesis = hidePostCodes(written, codes)
  return `${hypothesis.charAt(0).toUpperCase()}${hypothesis.slice(1)}`
}
