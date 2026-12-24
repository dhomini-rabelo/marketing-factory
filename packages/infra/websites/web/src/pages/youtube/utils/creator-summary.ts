import type { YoutubeCreator, YoutubeLanguage, YoutubeThirdPartyVideo } from '@/api/models/youtube-research'
import { CREATOR_TYPE_LABELS, FIT_LABELS } from '@/pages/youtube/utils/creator-labels'

export type CreatorCount = {
  label: string
  channels: number
  portuguese: number
}

export type SponsoredBrand = {
  brand: string
  videos: YoutubeThirdPartyVideo[]
}

export type LanguagePayers = {
  language: YoutubeLanguage
  payers: SponsoredBrand[]
}

const SUBSCRIBER_BANDS = [
  { label: 'Até 999', min: 0, max: 999 },
  { label: '1 mil a 9,9 mil', min: 1000, max: 9999 },
  { label: '10 mil a 99,9 mil', min: 10000, max: 99999 },
  { label: '100 mil ou mais', min: 100000, max: Infinity },
]

function countCreators(label: string, creators: YoutubeCreator[]): CreatorCount {
  return { label, channels: creators.length, portuguese: creators.filter(({ language }) => language === 'pt').length }
}

function countByKey(creators: YoutubeCreator[], readLabel: (creator: YoutubeCreator) => string | null): CreatorCount[] {
  const groups = new Map<string, YoutubeCreator[]>()
  for (const creator of creators) {
    const label = readLabel(creator)
    if (label === null) continue
    groups.set(label, [...(groups.get(label) ?? []), creator])
  }
  return Array.from(groups, ([label, group]) => countCreators(label, group)).sort(
    (first, second) => second.channels - first.channels,
  )
}

export function countBySubscribers(creators: YoutubeCreator[]): CreatorCount[] {
  if (creators.length === 0) return []
  const measured = SUBSCRIBER_BANDS.map(({ label, min, max }) =>
    countCreators(
      label,
      creators.filter(({ subscribers }) => subscribers !== null && subscribers >= min && subscribers <= max),
    ),
  )
  return [...measured, countCreators('Não conferido', creators.filter(({ subscribers }) => subscribers === null))]
}

export function countByType(creators: YoutubeCreator[]): CreatorCount[] {
  return countByKey(creators, ({ type }) => (type === null ? null : CREATOR_TYPE_LABELS[type]))
}

export function countByCountry(creators: YoutubeCreator[]): CreatorCount[] {
  return countByKey(creators, ({ country }) => country)
}

export function countByFit(creators: YoutubeCreator[]): CreatorCount[] {
  return ([3, 2, 1, 0] as const)
    .map((level) => countCreators(FIT_LABELS[level], creators.filter(({ fit }) => fit === level)))
    .filter(({ channels }) => channels > 0)
}

function groupByBrand(
  videos: YoutubeThirdPartyVideo[],
  readBrand: (video: YoutubeThirdPartyVideo) => string | null,
): SponsoredBrand[] {
  const groups = new Map<string, YoutubeThirdPartyVideo[]>()
  for (const video of videos) {
    if (video.commercialSignal !== 'sponsored') continue
    const brand = readBrand(video) ?? 'marca não identificada'
    groups.set(brand, [...(groups.get(brand) ?? []), video])
  }
  return Array.from(groups, ([brand, sponsored]) => ({ brand, videos: sponsored })).sort(
    (first, second) => second.videos.length - first.videos.length,
  )
}

export function groupSponsoredVideos(videos: YoutubeThirdPartyVideo[]): SponsoredBrand[] {
  return groupByBrand(videos, ({ mainBrand }) => mainBrand)
}

export function groupPayersByLanguage(videos: YoutubeThirdPartyVideo[]): LanguagePayers[] {
  return (['pt', 'en', 'other'] as const)
    .map((language) => ({
      language,
      payers: groupByBrand(
        videos.filter((video) => video.language === language),
        ({ sponsor, mainBrand }) => sponsor ?? mainBrand,
      ),
    }))
    .filter(({ payers }) => payers.length > 0)
}
