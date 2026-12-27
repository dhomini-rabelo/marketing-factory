import {
  TiktokAccountConfirmation,
  TiktokEvidence,
  TiktokPagesStudy,
  TiktokProfile,
  TiktokRoundData,
} from '@domain/competitor-analysis/enterprise/entities/tiktok-round-data'

const TIKTOK_HOST = 'tiktok.com'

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
  const linkedAccount = readLinkedAccount(evidence)
  const citedAccounts = [
    ...listInsideVideoAccounts(tiktokPages, queriedItem),
    ...(linkedAccount ? [linkedAccount] : []),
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

function readLinkedAccount(evidence: TiktokEvidence): string | null {
  const url = evidence.origin === 'example' ? null : evidence.url

  if (!url || !URL.canParse(url)) {
    return null
  }

  const { hostname, pathname } = new URL(url)
  const [, firstSegment] = pathname.split('/')
  const isTiktokHost = hostname === TIKTOK_HOST || hostname.endsWith(`.${TIKTOK_HOST}`)

  return isTiktokHost && firstSegment.startsWith('@') ? firstSegment.slice(1) : null
}
