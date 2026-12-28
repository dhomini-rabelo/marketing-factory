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
const COUNTRY_ALIASES = ['usa', 'estados unidos da america', 'inglaterra', 'holanda']
const NOT_APPLICABLE_SPELLING = 'na'
const NOT_COUNTRY_CODES = ['EU', 'EZ', 'QO', 'UN', 'XA', 'XB', 'ZZ']
const NAME_LOCALES = ['pt-BR', 'pt-PT', 'en']
const NAME_STYLES = ['long', 'short'] as const
const LETTERS = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ']
const REGION_CODE = /^[a-z]{2}$/i
const regionNames = new Intl.DisplayNames('pt-BR', { type: 'region' })
const countrySpellings = listCountrySpellings()

function normalizeSpelling(text: string): string {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
}

function listCountrySpellings(): Set<string> {
  const codes = LETTERS.flatMap((first) => LETTERS.map((second) => first + second)).filter(
    (code) => !NOT_COUNTRY_CODES.includes(code),
  )
  const names = NAME_LOCALES.flatMap((locale) =>
    NAME_STYLES.flatMap((style) => {
      const display = new Intl.DisplayNames(locale, { type: 'region', style, fallback: 'none' })

      return codes.flatMap((code) => {
        const name = display.of(code)

        return name ? [code, name] : []
      })
    }),
  )

  const spellings = new Set([...names, ...COUNTRY_ALIASES].map(normalizeSpelling))

  spellings.delete(NOT_APPLICABLE_SPELLING)

  return spellings
}

function findInformedCountry(study: TiktokPagesStudy, videoId: string): string | null {
  const informed = study.insideVideos
    .filter((inside) => inside.videoId === videoId)
    .map((inside) => inside.country)
    .filter((country) => typeof country === 'string')
    .map((country) => country.trim())
    .find((country) => countrySpellings.has(normalizeSpelling(country)))

  return informed ?? null
}

function nameCountry(country: string): string {
  return REGION_CODE.test(country) ? (regionNames.of(country.toUpperCase()) ?? country) : country
}

export const ORIGIN_PHRASES: Record<VideoOrigin, string> = {
  [VideoOrigin.BRAZIL]: 'do Brasil',
  [VideoOrigin.ABROAD]: 'do exterior',
  [VideoOrigin.UNCONFIRMED]: 'com país não confirmado',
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
