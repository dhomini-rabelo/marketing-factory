import type { Competitor } from '@/api/models/competitor'
import type { TiktokPagesStudy, TiktokProfile, TiktokRoundData } from '@/api/models/tiktok-round-data'
import { normalizeCompetitorName } from '@/layout/utils/competitor-analysis/normalize-competitor-name'
import { summarizeRhythm, type PostingRhythm } from '@/pages/channel/tiktok/utils/posting-rhythm'
import { readProfile, type ProfileReading } from '@/pages/channel/tiktok/utils/profile-reading'
import { compareViews, type ViewComparison } from '@/pages/channel/tiktok/utils/view-comparison'

export type MeasuredProfile = {
  reading: ProfileReading
  rhythm: PostingRhythm
  comparison: ViewComparison
}

export type BrandReading = {
  key: string
  brand: string
  profile: TiktokProfile | null
  measured: MeasuredProfile | null
}

type BrandProfile = TiktokProfile & { owner: { brand: string } }

export function readTiktokPages(data: TiktokRoundData): TiktokPagesStudy | null {
  if (data.scriptVersion !== 2) return null

  return data.tiktokPages ?? null
}

function isBrandProfile(profile: TiktokProfile): profile is BrandProfile {
  return 'brand' in profile.owner
}

export function measureProfile(study: TiktokPagesStudy, profile: TiktokProfile): MeasuredProfile | null {
  const reading = readProfile(study, profile)

  if (reading === null) return null

  return {
    reading,
    rhythm: summarizeRhythm(reading),
    comparison: compareViews(reading.posts.map((dated) => dated.post)),
  }
}

export function listBrandReadings(
  study: TiktokPagesStudy,
  competitors: Competitor[],
): BrandReading[] {
  const profiled = study.profiles
    .filter(isBrandProfile)
    .sort((left, right) => left.item - right.item)
    .map((profile) => ({
      key: `item-${profile.item}`,
      brand: profile.owner.brand,
      profile,
      measured: measureProfile(study, profile),
    }))
  const profiledNames = new Set(profiled.map((entry) => normalizeCompetitorName(entry.brand)))
  const withoutProfile = competitors
    .filter(
      (competitor) =>
        !competitor.incorrect && !profiledNames.has(normalizeCompetitorName(competitor.name)),
    )
    .map((competitor) => ({
      key: competitor.name,
      brand: competitor.name,
      profile: null,
      measured: null,
    }))

  return [...profiled, ...withoutProfile]
}
