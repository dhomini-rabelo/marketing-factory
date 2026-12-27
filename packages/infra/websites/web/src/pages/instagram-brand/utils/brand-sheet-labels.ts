import { InstagramSheetField, type InstagramBrandSheet } from '@/api/models/instagram'
import { formatAmount } from '@/pages/instagram/utils/format'

const MINIMUM_WATCHED_VIDEOS = 5
const MINIMUM_COMMENTS = 20
const NO_ACCOUNT_SAVED = 'nenhuma conta desta marca foi gravada nesta coleta'
const NO_POSTS_SAVED = '0 posts gravados'
export const NO_MENTIONING_POSTS = '0 posts de outras contas com esta marca anotada'

export const SHEET_FIELD_LABELS: Record<InstagramSheetField, string> = {
  [InstagramSheetField.SITE]: 'Site',
  [InstagramSheetField.PRICE]: 'Preço',
  [InstagramSheetField.FREE_PLAN]: 'Plano gratuito',
  [InstagramSheetField.DECLARED_USE]: 'Uso declarado',
  [InstagramSheetField.CHROME_EXTENSION]: 'Extensão do Chrome',
  [InstagramSheetField.APP_STORE]: 'Loja de aplicativos',
  [InstagramSheetField.TRUSTPILOT]: 'Trustpilot',
  [InstagramSheetField.COMMISSION]: 'Comissão de afiliado',
  [InstagramSheetField.CREATOR_PAY]: 'Pagamento a criadores',
}

export function describeOwnPostsCount(count: number): string {
  return formatAmount({
    value: count,
    singular: 'post desta conta gravado',
    plural: 'posts desta conta gravados',
  })
}

export function describeMentioningCount(count: number): string {
  return formatAmount({
    value: count,
    singular: 'post de outra conta com esta marca anotada',
    plural: 'posts de outras contas com esta marca anotada',
  })
}

export function describeOpening({ openingType, count, watched }: InstagramBrandSheet['opening']): string {
  const watchedVideos = formatAmount({
    value: watched,
    singular: 'vídeo com tipo de abertura anotado',
    plural: 'vídeos com tipo de abertura anotado',
  })
  if (openingType !== null) {
    return `${openingType}, em ${count} de ${watchedVideos}`
  }
  const isTie = count > 0
  if (isTie) {
    const tiedVideos = formatAmount({ value: count, singular: 'vídeo', plural: 'vídeos' })
    return `sem conclusão: empate entre as aberturas mais usadas, com ${tiedVideos} cada, em ${watchedVideos}`
  }
  return `sem conclusão: ${watchedVideos}; a conclusão pede ${MINIMUM_WATCHED_VIDEOS}`
}

export function describeUnreadComments(read: number): string {
  const readComments = formatAmount({
    value: read,
    singular: 'comentário lido',
    plural: 'comentários lidos',
  })
  return `não dá para dizer: ${readComments}; a conclusão pede ${MINIMUM_COMMENTS}`
}

type UnmeasuredItem = {
  what: string
  reason: string
}

export function listUnmeasured(sheet: InstagramBrandSheet): UnmeasuredItem[] {
  const ownPostsReason = sheet.accounts.length === 0 ? NO_ACCOUNT_SAVED : NO_POSTS_SAVED
  const items = [
    { what: 'Seguidores', reason: sheet.followers.value === null ? sheet.followers.reason : null },
    { what: 'Posts da conta', reason: sheet.posts.own.length === 0 ? ownPostsReason : null },
    { what: 'Quem cita', reason: sheet.posts.mentioning.length === 0 ? NO_MENTIONING_POSTS : null },
    {
      what: 'Abertura mais usada',
      reason: sheet.opening.openingType === null ? describeOpening(sheet.opening) : null,
    },
    {
      what: 'Tipos de comentário',
      reason: sheet.comments.kinds === null ? describeUnreadComments(sheet.comments.read) : null,
    },
    ...sheet.outside.map(({ field, reason }) => ({ what: SHEET_FIELD_LABELS[field], reason })),
  ]

  return items.flatMap(({ what, reason }) => (reason === null ? [] : [{ what, reason }]))
}
