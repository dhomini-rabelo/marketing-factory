import { InstagramCommentKind, type InstagramCommentReading } from '@/api/models/instagram'
import { formatAmount, formatCount, formatDate } from './format'
import { describeMissing } from './post-labels'

const NO_COMMENT_READING = 'nenhuma leitura de comentários deste post foi gravada'

export const COMMENT_KIND_LABELS: Record<InstagramCommentKind, string> = {
  [InstagramCommentKind.QUESTION]: 'pergunta',
  [InstagramCommentKind.USAGE]: 'uso',
  [InstagramCommentKind.OBJECTION]: 'objeção',
  [InstagramCommentKind.PRAISE]: 'elogio',
  [InstagramCommentKind.JOKE_REACTION]: 'piada ou reação',
  [InstagramCommentKind.SPAM]: 'spam',
}

export function describeCommentReading(reading: InstagramCommentReading | null): string {
  if (!reading) return `comentários: ${describeMissing(NO_COMMENT_READING)}`
  if (!reading.comments) return `comentários: ${describeMissing(reading.notMeasured.comments)}`

  const read = formatAmount({
    value: reading.readCount ?? reading.comments.length,
    singular: 'lido',
    plural: 'lidos',
  })
  const total =
    reading.totalCount === null
      ? ', total não medido'
      : ` de ${formatCount(reading.totalCount)}`

  return `${read}${total}, em ${formatDate(reading.readAt)}`
}
