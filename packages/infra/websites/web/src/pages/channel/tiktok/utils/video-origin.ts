import type { TiktokPagesStudy } from '@/api/models/tiktok-round-data'

export enum VideoOrigin {
  BRAZIL = 'brazil',
  ABROAD = 'abroad',
  UNCONFIRMED = 'unconfirmed',
}

export const VIDEO_ORIGINS = [VideoOrigin.BRAZIL, VideoOrigin.ABROAD, VideoOrigin.UNCONFIRMED]

export const VIDEO_ORIGIN_LABELS: Record<VideoOrigin, string> = {
  [VideoOrigin.BRAZIL]: 'Brasil',
  [VideoOrigin.ABROAD]: 'Exterior',
  [VideoOrigin.UNCONFIRMED]: 'País não confirmado',
}

export type OriginReading = { origin: VideoOrigin; country: string | null }

const BRAZIL_SPELLINGS = ['br', 'brasil', 'brazil']
const REGION_CODE = /^[a-z]{2}$/i
const regionNames = new Intl.DisplayNames('pt-BR', { type: 'region' })

function findInformedCountry(study: TiktokPagesStudy, videoId: string): string | null {
  const informed = study.insideVideos
    .filter((inside) => inside.videoId === videoId)
    .map((inside) => inside.country)
    .find((country) => typeof country === 'string')

  return informed?.trim() || null
}

function nameCountry(country: string): string {
  return REGION_CODE.test(country) ? (regionNames.of(country.toUpperCase()) ?? country) : country
}

export function readVideoOrigin(study: TiktokPagesStudy, videoId: string): OriginReading {
  const country = findInformedCountry(study, videoId)

  if (country === null) return { origin: VideoOrigin.UNCONFIRMED, country: null }

  const isBrazil = BRAZIL_SPELLINGS.includes(country.toLowerCase())

  return {
    origin: isBrazil ? VideoOrigin.BRAZIL : VideoOrigin.ABROAD,
    country: nameCountry(country),
  }
}
