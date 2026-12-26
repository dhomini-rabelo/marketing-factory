import type { YoutubeTopicVideo } from '@/api/models/youtube-research-topics'
import { formatCalendarDate } from '@/layout/utils/format-calendar-date'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'

const MONTH_LABELS = ['jan.', 'fev.', 'mar.', 'abr.', 'maio', 'jun.', 'jul.', 'ago.', 'set.', 'out.', 'nov.', 'dez.']
const SMALLEST_SHOWN_RATIO = 0.01
const SMALLEST_WHOLE_PER_DAY = 10

const SEARCH_RESULT_ONLY_REASON = 'Só o resultado da busca foi lido'
const VIEWS_MISSING_REASON = 'Visualizações não coletadas'

export function formatTopicDate(publishedAt: string, isDateApproximate: boolean): string {
  if (!isDateApproximate) return formatCalendarDate(publishedAt)
  const [year, month] = publishedAt.split('-')
  return `por volta de ${MONTH_LABELS[Number(month) - 1]} ${year}`
}

export function formatRatio(value: number): string {
  if (value > 0 && value < SMALLEST_SHOWN_RATIO) return 'menos de 0,01'
  return value.toLocaleString('pt-BR', { maximumFractionDigits: value < 1 ? 2 : 1 })
}

export function formatPerDay(value: number): string {
  return value < SMALLEST_WHOLE_PER_DAY ? formatRatio(value) : formatNumber(Math.round(value))
}

export function explainMissingDetail(video: YoutubeTopicVideo): string {
  return video.source === 'search_result' ? SEARCH_RESULT_ONLY_REASON : 'Não coletado'
}

export function explainMissingEngagement(video: YoutubeTopicVideo): string {
  return video.source === 'search_result' ? SEARCH_RESULT_ONLY_REASON : 'Curtidas ocultas ou não coletadas'
}

export function explainMissingViewsPerDay(video: YoutubeTopicVideo): string {
  if (video.views === null) return VIEWS_MISSING_REASON
  if (video.publishedAt === null) return 'Data não coletada'
  if (video.isDateApproximate) return 'A data é aproximada demais para a conta por dia'
  return 'Menos de 7 dias no ar'
}

export function explainMissingChannelMedian(video: YoutubeTopicVideo): string {
  return video.views === null ? VIEWS_MISSING_REASON : 'Canal sem lista de vídeos coletada'
}

export function explainMissingSubscriberRatio(video: YoutubeTopicVideo): string {
  return video.subscribers === null ? 'Inscritos do canal não coletados' : VIEWS_MISSING_REASON
}
