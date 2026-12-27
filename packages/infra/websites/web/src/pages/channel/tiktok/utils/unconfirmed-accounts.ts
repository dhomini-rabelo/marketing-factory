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
const LINKED_POST_PATH = /\/(?:video|photo)\/(\d+)/

function isUnconfirmedBrandAccount(profile: TiktokProfile): profile is CitedProfile {
  return (
    profile.confirmation === TiktokAccountConfirmation.UNCONFIRMED &&
    'brand' in profile.owner &&
    Boolean(profile.account)
  )
}

function isSameAccount(left: string, right: string): boolean {
  return left.toLowerCase() === right.toLowerCase()
}

function decodeSegment(segment: string): string {
  try {
    return decodeURIComponent(segment)
  } catch {
    return segment
  }
}

function listLinkedAccounts(study: TiktokPagesStudy, url: string | null | undefined): string[] {
  if (!url || !URL.canParse(url)) return []

  const { hostname, pathname } = new URL(url)
  const isTiktokHost = hostname === TIKTOK_HOST || hostname.endsWith(`.${TIKTOK_HOST}`)

  if (!isTiktokHost) return []

  const [, firstSegment = ''] = pathname.split('/')
  const segment = decodeSegment(firstSegment)
  const videoId = LINKED_POST_PATH.exec(pathname)?.[1]
  const postAccounts = study.posts
    .filter((post) => post.videoId === videoId)
    .map((post) => post.account)

  return segment.startsWith('@') ? [segment.slice(1), ...postAccounts] : postAccounts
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

  const isLinked = listLinkedAccounts(study, evidence.url).some((account) =>
    isSameAccount(account, profile.account),
  )

  if (isLinked) return true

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
