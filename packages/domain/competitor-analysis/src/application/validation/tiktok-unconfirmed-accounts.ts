import {
  TiktokAccountConfirmation,
  TiktokEvidence,
  TiktokPagesStudy,
  TiktokProfile,
  TiktokRoundData,
} from '@domain/competitor-analysis/enterprise/entities/tiktok-round-data'

const TIKTOK_HOST = 'tiktok.com'
const LINKED_POST_PATH = /\/(?:video|photo)\/(\d+)/

type UnconfirmedProfile = { item: number; account: string }

export function findUnconfirmedAccount(
  data: TiktokRoundData,
  evidence: TiktokEvidence,
): string | null {
  const { tiktokPages } = data

  if (!tiktokPages) {
    return null
  }

  const queriedItem = evidence.origin === 'annotation' ? evidence.queryNumber : null
  const citedAccounts = [
    ...listInsideVideoAccounts(tiktokPages, queriedItem),
    ...listLinkedAccounts(tiktokPages, evidence),
  ].map((account) => account.toLowerCase())
  const citedProfile = listUnconfirmedBrandProfiles(tiktokPages.profiles).find(
    ({ item, account }) => item === queriedItem || citedAccounts.includes(account.toLowerCase()),
  )

  return citedProfile?.account ?? null
}

function listUnconfirmedBrandProfiles(profiles: TiktokProfile[]): UnconfirmedProfile[] {
  return profiles.flatMap(({ item, owner, account, confirmation }) => {
    const isUnconfirmedBrand =
      'brand' in owner && confirmation === TiktokAccountConfirmation.UNCONFIRMED

    return isUnconfirmedBrand && account ? [{ item, account }] : []
  })
}

function listInsideVideoAccounts(
  { insideVideos, posts }: TiktokPagesStudy,
  item: number | null,
): string[] {
  const videoIds = new Set(
    insideVideos.filter((video) => video.item === item).map((video) => video.videoId),
  )

  return posts.filter((post) => videoIds.has(post.videoId)).map((post) => post.account)
}

function listLinkedAccounts({ posts }: TiktokPagesStudy, evidence: TiktokEvidence): string[] {
  const url = evidence.origin === 'example' ? null : evidence.url

  if (!url || !URL.canParse(url)) {
    return []
  }

  const { hostname, pathname } = new URL(url)
  const isTiktokHost = hostname === TIKTOK_HOST || hostname.endsWith(`.${TIKTOK_HOST}`)

  if (!isTiktokHost) {
    return []
  }

  const [, firstSegment] = pathname.split('/')
  const segment = decodeSegment(firstSegment)
  const videoId = LINKED_POST_PATH.exec(pathname)?.[1]
  const postAccounts = posts.filter((post) => post.videoId === videoId).map((post) => post.account)

  return segment.startsWith('@') ? [segment.slice(1), ...postAccounts] : postAccounts
}

function decodeSegment(segment: string): string {
  try {
    return decodeURIComponent(segment)
  } catch {
    return segment
  }
}
