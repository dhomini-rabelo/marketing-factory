import {
  InstagramCreatorArea,
  InstagramCreatorConnectionKind,
  InstagramCreatorFollowersOrigin,
  InstagramCreatorFoundThroughKind,
  InstagramCreatorVideoExclusion,
  InstagramLanguage,
  type InstagramCreator,
  type InstagramCreatorVideo,
} from '@/api/models/instagram'
import { CreatorGroup, MINIMUM_LIBRARY_CREATORS } from './creators'
import { formatAmount, formatCount, formatDate, formatTimes } from './format'
import {
  describeMissing,
  LANGUAGE_LABELS,
  NOT_COMPARED,
  TIMES_NORMAL_MARK_LABELS,
} from './post-labels'
import { TIMES_NORMAL_REASON_LABELS } from './reason-labels'

export const NO_SIGNAL_SEEN = 'nenhum sinal visto'
export const PROFILE_UNAVAILABLE = 'perfil fechado ou removido'
export const LIST_LANGUAGE_NOTE = 'idioma da lista, não conferido na conta'

export const AREA_LABELS: Record<InstagramCreatorArea, string> = {
  [InstagramCreatorArea.SALES]: 'vendas',
  [InstagramCreatorArea.PRODUCTIVITY]: 'produtividade',
  [InstagramCreatorArea.CAREER]: 'carreira',
  [InstagramCreatorArea.TECHNOLOGY]: 'tecnologia',
  [InstagramCreatorArea.OTHER]: 'outra',
}

export const FOUND_THROUGH_LABELS: Record<InstagramCreatorFoundThroughKind, string> = {
  [InstagramCreatorFoundThroughKind.HASHTAG]: 'hashtag',
  [InstagramCreatorFoundThroughKind.TAGGED]: 'marcação',
  [InstagramCreatorFoundThroughKind.VIDEO_TAB]: 'aba de vídeos',
  [InstagramCreatorFoundThroughKind.WEB_SEARCH]: 'busca na web',
  [InstagramCreatorFoundThroughKind.EXTERNAL_LIST]: 'lista de terceiros',
}

export const CONNECTION_LABELS: Record<InstagramCreatorConnectionKind, string> = {
  [InstagramCreatorConnectionKind.TAG]: 'marcação',
  [InstagramCreatorConnectionKind.JOINT_POST]: 'post em conjunto',
  [InstagramCreatorConnectionKind.PAID_PARTNERSHIP]: 'parceria paga',
  [InstagramCreatorConnectionKind.COUPON]: 'cupom',
  [InstagramCreatorConnectionKind.DECLARED_IN_BIO]: 'ligação declarada',
}

export const FOLLOWERS_ORIGIN_LABELS: Record<InstagramCreatorFollowersOrigin, string> = {
  [InstagramCreatorFollowersOrigin.DELIVERY]: 'entrega da coleta',
  [InstagramCreatorFollowersOrigin.PROFILE]: 'perfil da conta',
  [InstagramCreatorFollowersOrigin.POST]: 'post da conta',
}

export const GROUP_TITLES: Record<CreatorGroup, string> = {
  [CreatorGroup.LIBRARY]: 'com vídeo no acervo',
  [CreatorGroup.EXTERNAL_LIST]: 'achados em listas de terceiros',
  [CreatorGroup.OTHER_ORIGIN]: 'achados por outro caminho, sem vídeo no acervo',
}

const VIDEO_EXCLUSION_LABELS: Record<InstagramCreatorVideoExclusion, string> = {
  [InstagramCreatorVideoExclusion.CHOSEN_FROM_VIDEO_TAB]:
    'escolhido por estar entre os mais vistos da aba do criador',
  [InstagramCreatorVideoExclusion.NOT_FOUND_BY_HASHTAG_OR_TAGGED]:
    'não foi achado por hashtag nem por marcação',
}

const EXCLUSION_REASONS: Partial<Record<string, string>> = VIDEO_EXCLUSION_LABELS

const COMPARISON_REASONS: Partial<Record<string, string>> = {
  ...TIMES_NORMAL_REASON_LABELS,
  ...TIMES_NORMAL_MARK_LABELS,
}

const UNMEASURED_REASONS: Partial<Record<string, string>> = {
  'video-tab-not-read': 'a aba de vídeos dele não foi lida com login',
  'fewer-than-five-other-videos': 'menos de 5 vídeos medidos na aba',
  'no-library-posts': 'nenhum post dele no acervo',
  'mentioned-brands-not-measured': 'as marcas citadas nos posts dele não foram anotadas',
}

export function describeCreatorMissing(creator: InstagramCreator, field: string): string {
  const reason = creator.notMeasured[field]
  return describeMissing(reason && (UNMEASURED_REASONS[reason] ?? reason))
}

export function describeCreatorArea(creator: InstagramCreator): string {
  if (!creator.area) return describeCreatorMissing(creator, 'area')
  const area = AREA_LABELS[creator.area]
  return creator.areaDetail ? `${area} (${creator.areaDetail})` : area
}

export function describeCreatorFollowers(creator: InstagramCreator): string {
  return creator.followers
    ? formatCount(creator.followers.value)
    : describeCreatorMissing(creator, 'followers')
}

export function describeHabitualMedian(creator: InstagramCreator): string {
  return creator.habitualViews
    ? formatCount(creator.habitualViews.median)
    : describeCreatorMissing(creator, 'habitualViews')
}

export function describeHabitualViews(creator: InstagramCreator): string {
  const views = creator.habitualViews
  if (!views) return describeCreatorMissing(creator, 'habitualViews')
  const videos = formatAmount({ value: views.measuredVideos, singular: 'vídeo', plural: 'vídeos' })
  return `${formatCount(views.median)}, de ${formatCount(views.lowest)} a ${formatCount(views.highest)}, de ${videos}`
}

export function describeLastVideo(creator: InstagramCreator): string {
  if (!creator.lastVideo) return describeCreatorMissing(creator, 'lastVideo')
  const { publishedAt, tabReadAt } = creator.lastVideo
  return `${formatDate(publishedAt)}, aba lida em ${formatDate(tabReadAt)}`
}

export function describeCitedTools(creator: InstagramCreator): string {
  if (creator.citedTools.length > 0) return creator.citedTools.join(', ')
  return creator.notMeasured.citedTools
    ? describeCreatorMissing(creator, 'citedTools')
    : 'nenhuma'
}

export function describeConnectedBrands(creator: InstagramCreator): string {
  if (!creator.connections) return describeCreatorMissing(creator, 'connections')
  if (creator.connections.length === 0) return NO_SIGNAL_SEEN
  return [...new Set(creator.connections.map(({ brand }) => brand))].join(', ')
}

export function describeListDate(creator: InstagramCreator): string {
  const date = creator.followers?.dateOnSource
  return date ? formatListDate(date) : describeMissing()
}

export function formatListDate(date: string): string {
  return date.replace(/(\d{4})-(\d{2})-(\d{2})/g, '$3/$2/$1')
}

export function describePartnershipNotice({ hasPartnershipNotice }: InstagramCreator): string {
  if (hasPartnershipNotice === null) return `aviso de parceria no vídeo: ${describeMissing()}`
  return `aviso de parceria no vídeo: ${hasPartnershipNotice ? 'visto' : 'não visto'}`
}

export function describeVideoResult({ timesNormal, reason }: InstagramCreatorVideo): string {
  if (timesNormal !== null) return `${formatTimes(timesNormal)} o normal dele`
  const exclusion = reason ? EXCLUSION_REASONS[reason] : undefined
  if (exclusion) return `sem resultado: ${exclusion}`
  const comparison = reason ? COMPARISON_REASONS[reason] : undefined
  return `${NOT_COMPARED}: ${comparison ?? 'o motivo não foi registrado'}`
}

export function describeLanguageHeading(language: InstagramLanguage): string {
  return `Em ${LANGUAGE_LABELS[language]}`
}

type PartialLanguageInput = {
  count: number
  language: InstagramLanguage
}

export function describePartialLanguage({ count, language }: PartialLanguageInput): string {
  return `resultado parcial: ${count} de ${MINIMUM_LIBRARY_CREATORS} criadores em ${LANGUAGE_LABELS[language]}`
}

export function describeOtherLanguageCreators(count: number): string {
  const creators = formatAmount({
    value: count,
    singular: 'criador fala',
    plural: 'criadores falam',
  })
  const analysis = count === 1 ? 'não foi analisado' : 'não foram analisados'
  return `${creators} em outro idioma e ${analysis}`
}
