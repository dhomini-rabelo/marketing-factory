import {
  TiktokBrandMentionAnswer,
  TiktokMarket,
  type TiktokCreator,
  type TiktokInsideVideo,
  type TiktokPagesStudy,
  type TiktokPost,
  type TiktokProfile,
  type TiktokRoundData,
} from '@/api/models/tiktok-round-data'
import { normalizeCompetitorName } from '@/layout/utils/competitor-analysis/normalize-competitor-name'
import {
  measureProfile,
  readTiktokPages,
  type MeasuredProfile,
} from '@/pages/channel/tiktok/utils/brand-readings'
import {
  readPaidDisclosure,
  type DisclosureReading,
} from '@/pages/channel/tiktok/utils/paid-disclosure'
import { readPostSeconds, toBrazilDay } from '@/pages/channel/tiktok/utils/post-dates'
import { readViews } from '@/pages/channel/tiktok/utils/post-views'
import { isExample } from '@/pages/channel/tiktok/utils/round-values'
import {
  readVideoOrigin,
  VideoOrigin,
  type OriginReading,
} from '@/pages/channel/tiktok/utils/video-origin'

export type CreatorVideo = {
  post: TiktokPost
  day: number
  origin: OriginReading
  disclosure: DisclosureReading
  inside: TiktokInsideVideo | null
  brands: string[]
  terms: string[]
}

export type CreatorReading = {
  key: string
  account: string
  profile: TiktokProfile | null
  measured: MeasuredProfile | null
  origin: OriginReading
  brands: string[]
  posts: TiktokPost[]
  videos: CreatorVideo[]
  leadVideo: CreatorVideo | null
  hasSearches: boolean
  note: TiktokCreator | null
  isExampleNote: boolean
  isExampleOnly: boolean
}

type CreatorSources = {
  brandAccounts: Set<string>
  profiles: Map<string, TiktokProfile>
  notes: Map<string, TiktokCreator>
  posts: TiktokPost[]
  videos: CreatorVideo[]
}

const NO_FOLLOWERS = -1

function stripAccount(account: string): string {
  return account.trim().replace(/^@/, '')
}

function keyAccount(account: string): string {
  return stripAccount(account).toLowerCase()
}

function indexBy<Entry>(
  entries: Entry[],
  readKey: (entry: Entry) => string | undefined,
): Map<string, Entry> {
  const index = new Map<string, Entry>()

  for (const entry of entries) {
    const key = readKey(entry)

    if (key && !index.has(key)) index.set(key, entry)
  }

  return index
}

function listBrandAccounts(study: TiktokPagesStudy): Set<string> {
  return new Set(
    study.profiles.flatMap(({ owner, account }) =>
      'brand' in owner && account ? [keyAccount(account)] : [],
    ),
  )
}

function indexCreatorProfiles(study: TiktokPagesStudy): Map<string, TiktokProfile> {
  const profiles = study.profiles
    .filter((profile) => 'creator' in profile.owner)
    .sort((left, right) => left.item - right.item)

  return indexBy(profiles, ({ account }) => account && keyAccount(account))
}

function compareLatestFirst(left: TiktokPost, right: TiktokPost): number {
  return readPostSeconds(right.videoId) - readPostSeconds(left.videoId)
}

function listMentionedBrands(posts: TiktokPost[]): string[] {
  const names = posts
    .flatMap((post) => post.brandMentions ?? [])
    .filter((mention) => mention.about === TiktokBrandMentionAnswer.YES)
    .map((mention) => mention.brand)

  return [...indexBy(names, normalizeCompetitorName).values()]
}

function listSearchTerms(study: TiktokPagesStudy, videoId: string): string[] {
  const terms = study.searches
    .filter((search) => search.videoIds.includes(videoId))
    .sort((left, right) => left.item - right.item)
    .map((search) => search.term)

  return [...new Set(terms)]
}

function findInside(study: TiktokPagesStudy, videoId: string): TiktokInsideVideo | null {
  const [first] = study.insideVideos
    .filter((inside) => inside.videoId === videoId)
    .sort((left, right) => left.item - right.item)

  return first ?? null
}

function describeVideo(study: TiktokPagesStudy, post: TiktokPost): CreatorVideo {
  return {
    post,
    day: toBrazilDay(readPostSeconds(post.videoId)),
    origin: readVideoOrigin(study, post.videoId),
    disclosure: readPaidDisclosure(study, post),
    inside: findInside(study, post.videoId),
    brands: listMentionedBrands([post]),
    terms: listSearchTerms(study, post.videoId),
  }
}

function listFoundVideos(study: TiktokPagesStudy): CreatorVideo[] {
  return [...study.posts]
    .sort(compareLatestFirst)
    .map((post) => describeVideo(study, post))
    .filter((video) => video.terms.length > 0 || video.inside !== null)
}

function listBrandSearchAccounts(study: TiktokPagesStudy, videos: CreatorVideo[]): string[] {
  const videoIds = new Set(
    study.searches.filter((search) => search.brand !== null).flatMap((search) => search.videoIds),
  )

  return videos
    .filter((video) => video.brands.length > 0 && videoIds.has(video.post.videoId))
    .map((video) => keyAccount(video.post.account))
}

function pickLeadVideo(videos: CreatorVideo[]): CreatorVideo | null {
  const speaksOfBrand = (video: CreatorVideo) => video.brands.length > 0
  const wasOpened = (video: CreatorVideo) => video.inside !== null

  return (
    videos.find((video) => speaksOfBrand(video) && wasOpened(video)) ??
    videos.find(speaksOfBrand) ??
    videos.find(wasOpened) ??
    videos[0] ??
    null
  )
}

function readAccountOrigin(videos: CreatorVideo[]): OriginReading {
  const located = videos.find((video) => video.origin.country !== null)

  return located?.origin ?? { origin: VideoOrigin.UNCONFIRMED, country: null }
}

function listAccountVideos(videos: CreatorVideo[], key: string): CreatorVideo[] {
  return videos.filter((video) => keyAccount(video.post.account) === key)
}

export function readCreatorOrigin(study: TiktokPagesStudy, account: string): OriginReading {
  return readAccountOrigin(listAccountVideos(listFoundVideos(study), keyAccount(account)))
}

function readCreator(
  study: TiktokPagesStudy,
  key: string,
  sources: CreatorSources,
): CreatorReading {
  const profile = sources.profiles.get(key) ?? null
  const note = sources.notes.get(key) ?? null
  const posts = sources.posts.filter((post) => keyAccount(post.account) === key)
  const videos = listAccountVideos(sources.videos, key)

  const isExampleNote = note !== null && isExample(note.evidence)

  return {
    key,
    account: stripAccount(profile?.account ?? posts[0]?.account ?? note?.handle ?? key),
    profile,
    measured: profile === null ? null : measureProfile(study, profile),
    origin: readAccountOrigin(videos),
    brands: listMentionedBrands(posts),
    posts,
    videos,
    leadVideo: pickLeadVideo(videos),
    hasSearches: study.searches.length > 0,
    note,
    isExampleNote,
    isExampleOnly: isExampleNote && profile === null && posts.length === 0,
  }
}

function readFollowers(creator: CreatorReading): number {
  const followers = creator.profile?.followers

  return followers === undefined ? NO_FOLLOWERS : (readViews(followers)?.amount ?? NO_FOLLOWERS)
}

function compareCreators(left: CreatorReading, right: CreatorReading): number {
  return (
    Number(left.isExampleOnly) - Number(right.isExampleOnly) ||
    Number(right.measured !== null) - Number(left.measured !== null) ||
    readFollowers(right) - readFollowers(left) ||
    left.key.localeCompare(right.key)
  )
}

export function listCreatorReadings(
  data: TiktokRoundData,
  study: TiktokPagesStudy,
): CreatorReading[] {
  const sources: CreatorSources = {
    brandAccounts: listBrandAccounts(study),
    profiles: indexCreatorProfiles(study),
    notes: indexBy(data.creators.fromTool, (creator) => keyAccount(creator.handle)),
    posts: [...study.posts].sort(compareLatestFirst),
    videos: listFoundVideos(study),
  }
  const keys = new Set([
    ...sources.profiles.keys(),
    ...sources.notes.keys(),
    ...listBrandSearchAccounts(study, sources.videos),
  ])

  return [...keys]
    .filter((key) => !sources.brandAccounts.has(key))
    .map((key) => readCreator(study, key, sources))
    .sort(compareCreators)
}

function listCategoryVideoIds(study: TiktokPagesStudy): Set<string> {
  const idsOf = (isBrandSearch: boolean) =>
    study.searches
      .filter((search) => (search.brand !== null) === isBrandSearch)
      .flatMap((search) => search.videoIds)
  const brandIds = new Set(idsOf(true))

  return new Set(idsOf(false).filter((videoId) => !brandIds.has(videoId)))
}

export function listBrazilSearchAccounts(
  study: TiktokPagesStudy,
): { key: string; isCategoryOnly: boolean }[] {
  const brandAccounts = listBrandAccounts(study)
  const videos = listFoundVideos(study)
  const searched = videos.filter((video) => video.terms.length > 0)
  const accounts = new Set(
    searched
      .map((video) => keyAccount(video.post.account))
      .filter((key) => !brandAccounts.has(key))
      .filter(
        (key) =>
          readAccountOrigin(listAccountVideos(videos, key)).origin === VideoOrigin.BRAZIL,
      ),
  )
  const categoryIds = listCategoryVideoIds(study)

  return [...accounts].map((key) => ({
    key,
    isCategoryOnly: listAccountVideos(searched, key).every((video) =>
      categoryIds.has(video.post.videoId),
    ),
  }))
}

export function countBrazilCreators(
  study: TiktokPagesStudy,
): { total: number; terms: string[] } | null {
  if (study.searches.length === 0) return null

  const accounts = new Set(listBrazilSearchAccounts(study).map(({ key }) => key))
  const broughtIds = new Set(
    listFoundVideos(study)
      .filter((video) => video.terms.length > 0 && accounts.has(keyAccount(video.post.account)))
      .map((video) => video.post.videoId),
  )
  const terms = [...study.searches]
    .sort((left, right) => left.item - right.item)
    .filter((search) => search.videoIds.some((videoId) => broughtIds.has(videoId)))
    .map((search) => search.term)

  return { total: accounts.size, terms: [...new Set(terms)] }
}

export function hasBrazilCreator(data: TiktokRoundData): boolean {
  const study = readTiktokPages(data)

  if (study === null) {
    return data.creators.fromTool.some((creator) => creator.market === TiktokMarket.BRAZIL)
  }

  const isAmongProfiles = listCreatorReadings(data, study).some(
    (creator) => creator.origin.origin === VideoOrigin.BRAZIL,
  )

  return isAmongProfiles || (countBrazilCreators(study)?.total ?? 0) > 0
}
