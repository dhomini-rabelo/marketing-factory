import {
  TiktokAccountConfirmation,
  type TiktokConclusion,
  type TiktokEvidence,
  type TiktokPagesStudy,
  type TiktokProfile,
  type TiktokRoundData,
} from '@/api/models/tiktok-round-data'
import { readTiktokPages } from '@/pages/channel/tiktok/utils/brand-readings'

export type CitedProfile = TiktokProfile & { owner: { brand: string }; account: string }

const TIKTOK_HOST = 'tiktok.com'

function isUnconfirmedBrandAccount(profile: TiktokProfile): profile is CitedProfile {
  return (
    profile.confirmation === TiktokAccountConfirmation.UNCONFIRMED &&
    'brand' in profile.owner &&
    Boolean(profile.account)
  )
}

function isSameAccount(left: string | null, right: string): boolean {
  return left?.toLowerCase() === right.toLowerCase()
}

function readLinkedAccount(url: string | null | undefined): string | null {
  if (!url || !URL.canParse(url)) return null

  const { hostname, pathname } = new URL(url)
  const [, firstSegment = ''] = pathname.split('/')
  const isTiktokHost = hostname === TIKTOK_HOST || hostname.endsWith(`.${TIKTOK_HOST}`)

  return isTiktokHost && firstSegment.startsWith('@') ? firstSegment.slice(1) : null
}

function isQueryOfAccount(
  study: TiktokPagesStudy,
  queryNumber: number,
  profile: CitedProfile,
): boolean {
  if (queryNumber === profile.item) return true

  const insideIds = study.insideVideos
    .filter((inside) => inside.item === queryNumber)
    .map((inside) => inside.videoId)

  return study.posts.some(
    (post) => insideIds.includes(post.videoId) && isSameAccount(post.account, profile.account),
  )
}

function doesCite(
  study: TiktokPagesStudy,
  evidence: TiktokEvidence,
  profile: CitedProfile,
): boolean {
  if (evidence.origin === 'example') return false

  if (isSameAccount(readLinkedAccount(evidence.url), profile.account)) return true

  return (
    evidence.origin === 'annotation' && isQueryOfAccount(study, evidence.queryNumber, profile)
  )
}

export function listCitedUnconfirmed(
  data: TiktokRoundData,
  conclusion: TiktokConclusion,
): CitedProfile[] {
  const study = readTiktokPages(data)

  if (study === null) return []

  return study.profiles
    .filter(isUnconfirmedBrandAccount)
    .filter((profile) =>
      conclusion.evidences.some((evidence) => doesCite(study, evidence, profile)),
    )
    .sort((left, right) => left.item - right.item)
}
