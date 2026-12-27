import type { Column } from '@/pages/channel/tiktok/components/data-table'
import { nameBrand } from '@/pages/channel/tiktok/components/chapters/competitors/utils/name-brand'
import type { BrandUgc, UgcVideo } from '@/pages/channel/tiktok/utils/brand-ugc'
import {
  formatCount,
  formatDayMonth,
  formatNumber,
  joinNames,
} from '@/pages/channel/tiktok/utils/number-format'
import {
  countUgcByMonth,
  findLastCountedDay,
  type UgcCalendar,
  type UgcCoverage,
} from '@/pages/channel/tiktok/utils/ugc-months'
import { VIDEO_ORIGINS, VideoOrigin } from '@/pages/channel/tiktok/utils/video-origin'

export const NONE_FOUND = 'nenhum achado'
export const NOT_COLLECTED = 'não coletado'
export const EMPTY_GROUP = 'nenhum vídeo achado neste grupo nas buscas feitas'

export const GROUP_PHRASES: Record<VideoOrigin, string> = {
  [VideoOrigin.BRAZIL]: 'no Brasil',
  [VideoOrigin.ABROAD]: 'no exterior',
  [VideoOrigin.UNCONFIRMED]: 'com país não confirmado',
}

export function filterByOrigin(videos: UgcVideo[], origin: VideoOrigin): UgcVideo[] {
  return videos.filter((video) => video.origin.origin === origin)
}

export function nameUgcBrand({ brand, reading }: BrandUgc): string {
  return reading ? nameBrand(reading) : brand
}

function describeLastMonth({ months }: UgcCalendar, lastDay: number): string {
  return `${months[months.length - 1].label}, até ${formatDayMonth(lastDay)}`
}

export function listMonthColumns(calendar: UgcCalendar): Column[] {
  const { months } = calendar

  return [
    { label: `antes de ${months[0].label}` },
    ...months.slice(0, -1).map(({ label }) => ({ label })),
    { label: describeLastMonth(calendar, calendar.lastDay) },
  ]
}

function countLastMonth(videos: UgcVideo[], calendar: UgcCalendar, brand: BrandUgc): number {
  const { months } = countUgcByMonth(videos, calendar, brand)

  return months[months.length - 1]?.videos ?? 0
}

function describeLastMonthGroups(brand: BrandUgc, calendar: UgcCalendar): string {
  const groups = VIDEO_ORIGINS.map((origin) => ({
    phrase: GROUP_PHRASES[origin],
    total: countLastMonth(filterByOrigin(brand.videos, origin), calendar, brand),
  }))
  const counted = groups
    .filter(({ total }) => total > 0)
    .map(({ phrase, total }, position) =>
      position === 0
        ? `pelo menos ${formatCount(total, 'vídeo', 'vídeos')} de terceiros ${phrase}`
        : `${formatNumber(total)} ${phrase}`,
    )
  const empty = groups
    .filter(({ total }) => total === 0 && brand.searches.length > 0)
    .map(({ phrase }) => `${NONE_FOUND} ${phrase}`)

  return joinNames([...counted, ...empty])
}

function describeNothingInLastMonth(brands: BrandUgc[], calendar: UgcCalendar): string {
  const cuts = new Set(brands.map((brand) => findLastCountedDay(brand, calendar)))
  const period =
    cuts.size > 1
      ? `${calendar.months[calendar.months.length - 1].label}, até a véspera da leitura de cada marca`
      : describeLastMonth(calendar, calendar.lastDay)

  return `Nenhum vídeo de terceiros achado em ${period}.`
}

export function describeFrequencyFinding(brands: BrandUgc[], calendar: UgcCalendar): string {
  const [leader] = brands
    .map((brand) => ({ brand, total: countLastMonth(brand.videos, calendar, brand) }))
    .sort((left, right) => right.total - left.total)

  if (!leader || leader.total === 0) return describeNothingInLastMonth(brands, calendar)

  const period = describeLastMonth(calendar, findLastCountedDay(leader.brand, calendar))
  const groups = describeLastMonthGroups(leader.brand, calendar)

  return `Em ${period}, a ${nameUgcBrand(leader.brand)} teve ${groups}.`
}

type CoveredVideos = { coverage: UgcCoverage; videos: UgcVideo[] }

export function describeReadDayVideos(
  groups: CoveredVideos[],
  calendar: UgcCalendar,
): string | null {
  const leftOut = groups.flatMap(({ coverage, videos }) => {
    const lastDay = findLastCountedDay(coverage, calendar)

    return videos.filter((video) => video.day > lastDay)
  })
  const total = new Set(leftOut.map((video) => video.post.videoId)).size

  if (total === 0) return null

  const distinctDays = [...new Set(leftOut.map((video) => video.day))].sort(
    (left, right) => left - right,
  )
  const days = joinNames(distinctDays.map(formatDayMonth))
  const subject = formatCount(total, `vídeo de ${days} fica`, `vídeos de ${days} ficam`)

  return `Mais ${subject} fora dos meses: a contagem para na véspera da leitura.`
}
