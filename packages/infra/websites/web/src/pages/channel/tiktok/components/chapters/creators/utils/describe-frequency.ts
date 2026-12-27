import type { Column } from '@/pages/channel/tiktok/components/data-table'
import { nameBrand } from '@/pages/channel/tiktok/components/chapters/competitors/utils/name-brand'
import type { BrandUgc, UgcVideo } from '@/pages/channel/tiktok/utils/brand-ugc'
import {
  formatCount,
  formatDayMonth,
  formatNumber,
  joinNames,
} from '@/pages/channel/tiktok/utils/number-format'
import { countUgcByMonth, type UgcCalendar } from '@/pages/channel/tiktok/utils/ugc-months'
import { VIDEO_ORIGINS, VideoOrigin } from '@/pages/channel/tiktok/utils/video-origin'

export const NONE_FOUND = 'nenhum achado'
export const EMPTY_GROUP = 'nenhum vídeo achado neste grupo nas buscas feitas'

export const GROUP_PHRASES: Record<VideoOrigin, string> = {
  [VideoOrigin.BRAZIL]: 'no Brasil',
  [VideoOrigin.ABROAD]: 'no exterior',
  [VideoOrigin.UNCONFIRMED]: 'com país não confirmado',
}

export function filterByOrigin(videos: UgcVideo[], origin: VideoOrigin): UgcVideo[] {
  return videos.filter((video) => video.origin.origin === origin)
}

function describeLastMonth({ months, lastDay }: UgcCalendar): string {
  return `${months[months.length - 1].label}, até ${formatDayMonth(lastDay)}`
}

export function listMonthColumns(calendar: UgcCalendar): Column[] {
  const { months } = calendar

  return [
    { label: `antes de ${months[0].label}` },
    ...months.slice(0, -1).map(({ label }) => ({ label })),
    { label: describeLastMonth(calendar) },
  ]
}

function countLastMonth(videos: UgcVideo[], calendar: UgcCalendar): number {
  const { months } = countUgcByMonth(videos, calendar)

  return months[months.length - 1].videos
}

function describeLastMonthGroups(videos: UgcVideo[], calendar: UgcCalendar): string {
  const groups = VIDEO_ORIGINS.map((origin) => ({
    phrase: GROUP_PHRASES[origin],
    total: countLastMonth(filterByOrigin(videos, origin), calendar),
  }))
  const counted = groups
    .filter(({ total }) => total > 0)
    .map(({ phrase, total }, position) =>
      position === 0
        ? `pelo menos ${formatCount(total, 'vídeo', 'vídeos')} de terceiros ${phrase}`
        : `${formatNumber(total)} ${phrase}`,
    )
  const empty = groups
    .filter(({ total }) => total === 0)
    .map(({ phrase }) => `${NONE_FOUND} ${phrase}`)

  return joinNames([...counted, ...empty])
}

export function describeFrequencyFinding(brands: BrandUgc[], calendar: UgcCalendar): string {
  const [leader] = brands
    .map((brand) => ({ brand, total: countLastMonth(brand.videos, calendar) }))
    .sort((left, right) => right.total - left.total)

  if (!leader || leader.total === 0) {
    return `Nenhum vídeo de terceiros achado em ${describeLastMonth(calendar)}.`
  }

  const { brand, reading, videos } = leader.brand
  const name = reading ? nameBrand(reading) : brand

  return `Em ${describeLastMonth(calendar)}, a ${name} teve ${describeLastMonthGroups(videos, calendar)}.`
}

export function describeReadDayVideos(videos: UgcVideo[], { lastDay }: UgcCalendar): string | null {
  const total = videos.filter((video) => video.day > lastDay).length

  if (total === 0) return null

  const day = formatDayMonth(lastDay + 1)
  const subject = formatCount(total, `vídeo de ${day} fica`, `vídeos de ${day} ficam`)

  return `Mais ${subject} fora dos meses: a contagem para na véspera da leitura.`
}
