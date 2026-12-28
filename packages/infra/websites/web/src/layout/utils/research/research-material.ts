import type {
  ResearchComment,
  ResearchDetail,
  ResearchMaterialCount,
  ResearchMaterialKind,
  ResearchMaterialPage,
} from '@/api/models/research-material'
import { formatCalendarDate } from '@/layout/utils/format-calendar-date'
import { formatCount } from '@/pages/seo/utils/format-count'

export const MATERIAL_KIND_LABELS: Record<ResearchMaterialKind, string> = {
  video: 'Vídeos',
  post: 'Publicações',
  ad: 'Anúncios',
  transcript: 'Transcrições',
  comments: 'Comentários',
  reading: 'Leituras',
  channel: 'Canais',
  creator: 'Criadores',
  page: 'Páginas',
  search: 'Buscas',
}

const KIND_ORDER = Object.keys(MATERIAL_KIND_LABELS)
const SECONDS_PER_MINUTE = 60
const MINUTES_PER_HOUR = 60
const ISO_DATE_PREFIX = /^\d{4}-\d{2}-\d{2}/
const WEB_ADDRESS = /^https?:\/\//i

export function isWebAddress(value: string) {
  return WEB_ADDRESS.test(value)
}

export function sortMaterialCounts(counts: ResearchMaterialCount[]) {
  return [...counts].sort((first, second) => KIND_ORDER.indexOf(first.kind) - KIND_ORDER.indexOf(second.kind))
}

export function findNextMaterialOffset(lastPage: ResearchMaterialPage, pages: ResearchMaterialPage[]) {
  const loadedCount = pages.reduce((count, page) => count + page.items.length, 0)
  return lastPage.items.length > 0 && loadedCount < lastPage.total ? loadedCount : undefined
}

export function formatSegmentStart(startSeconds: number) {
  const totalSeconds = Math.floor(startSeconds)
  const totalMinutes = Math.floor(totalSeconds / SECONDS_PER_MINUTE)
  const hours = Math.floor(totalMinutes / MINUTES_PER_HOUR)
  const minutes = totalMinutes % MINUTES_PER_HOUR
  const seconds = String(totalSeconds % SECONDS_PER_MINUTE).padStart(2, '0')
  return hours > 0 ? `${hours}:${String(minutes).padStart(2, '0')}:${seconds}` : `${minutes}:${seconds}`
}

function formatPublishedAt(publishedAt: string) {
  const isoDate = publishedAt.match(ISO_DATE_PREFIX)?.[0]
  return isoDate ? formatCalendarDate(isoDate) : publishedAt
}

export function describeComment(comment: ResearchComment) {
  return [
    `#${comment.position}`,
    comment.isReply && 'resposta',
    comment.isFromChannelOwner && 'do autor da publicação',
    comment.likes !== null && formatCount(comment.likes, 'curtida', 'curtidas'),
    comment.publishedAt && formatPublishedAt(comment.publishedAt),
  ]
    .filter(Boolean)
    .join(' · ')
}

export function formatDetailValue(value: ResearchDetail['value']) {
  if (value === null) return 'não informado'
  if (typeof value === 'boolean') return value ? 'sim' : 'não'
  return String(value)
}
