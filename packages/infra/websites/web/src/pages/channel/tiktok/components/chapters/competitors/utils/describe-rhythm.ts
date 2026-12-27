import type { MeasuredProfile } from '@/pages/channel/tiktok/utils/brand-readings'
import {
  describeStillness,
  describeUnreadWindow,
} from '@/pages/channel/tiktok/utils/describe-readings'
import { formatCount } from '@/pages/channel/tiktok/utils/number-format'

export function isWithoutReadVideos({ reading }: MeasuredProfile): boolean {
  return reading.hasNoVideos || reading.posts.length === 0
}

export function describeRhythm(brand: string, { reading, rhythm }: MeasuredProfile): string {
  const { count } = rhythm.last84Days

  if (reading.hasNoVideos) return `${brand}: nenhum vídeo no perfil.`

  if (reading.posts.length === 0) return `${brand}: nenhum vídeo lido.`

  if (count === null) {
    return `${brand}: ${describeUnreadWindow(reading)}, sem número de 84 dias nem de semanas.`
  }

  if (count === 0) return `${brand}: ${describeStillness(rhythm)}.`

  const posted = formatCount(count, 'vídeo', 'vídeos')

  return `${brand} postou ${posted} nos últimos 84 dias, com post em ${rhythm.weeksWithPost} das 12 semanas.`
}
