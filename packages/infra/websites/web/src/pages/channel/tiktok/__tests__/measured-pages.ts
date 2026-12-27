import {
  TiktokAccountConfirmation,
  type TiktokPagesStudy,
  type TiktokPost,
  type TiktokProfile,
} from '@/api/models/tiktok-round-data'
import {
  makeTiktokPost,
  makeTiktokSavedPage,
} from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import {
  MEASURED_ACCOUNTS,
  type MeasuredAccountName,
} from '@/pages/channel/tiktok/utils/__tests__/measured-accounts'

const MEASURED_READ_AT = '2026-12-24T00:10:00-03:00'

type MeasuredBrand = {
  item: number
  brand: string
  account: string
  measured: MeasuredAccountName
  confirmation: TiktokAccountConfirmation
  proofUrl?: string
}

const MEASURED_BRANDS: MeasuredBrand[] = [
  {
    item: 1,
    brand: 'tl;dv',
    account: 'tldv.io',
    measured: 'tldv',
    confirmation: TiktokAccountConfirmation.CONFIRMED,
    proofUrl: 'https://tldv.io',
  },
  {
    item: 2,
    brand: 'Otter',
    account: 'otter.ai',
    measured: 'otter',
    confirmation: TiktokAccountConfirmation.CONFIRMED,
    proofUrl: 'https://otter.ai',
  },
  {
    item: 3,
    brand: 'MeetGeek',
    account: 'meetgeek',
    measured: 'meetgeek',
    confirmation: TiktokAccountConfirmation.UNCONFIRMED,
  },
  {
    item: 4,
    brand: 'Tactiq',
    account: 'tactiq',
    measured: 'tactiq',
    confirmation: TiktokAccountConfirmation.CONFIRMED,
    proofUrl: 'https://tactiq.io',
  },
  {
    item: 5,
    brand: 'Fireflies',
    account: 'fireflies',
    measured: 'fireflies',
    confirmation: TiktokAccountConfirmation.CONFIRMED,
    proofUrl: 'https://fireflies.ai',
  },
]

const NOT_FOUND_PROFILE: TiktokProfile = {
  item: 6,
  owner: { brand: 'Fathom' },
  confirmation: TiktokAccountConfirmation.NOT_FOUND,
  searchedIn: ['busca do TikTok', 'site da marca'],
}

function makeMeasuredProfile(entry: MeasuredBrand): TiktokProfile {
  return {
    item: entry.item,
    owner: { brand: entry.brand },
    account: entry.account,
    confirmation: entry.confirmation,
    proofUrl: entry.proofUrl,
    videoTotal: MEASURED_ACCOUNTS[entry.measured].videoTotal,
  }
}

function makeMeasuredPosts(entry: MeasuredBrand): TiktokPost[] {
  return MEASURED_ACCOUNTS[entry.measured].posts.map((post) =>
    makeTiktokPost({
      videoId: post.id,
      account: entry.account,
      seenIn: [entry.item],
      viewsItem: entry.item,
      views: String(post.views),
      pinned: post.isPinned,
    }),
  )
}

export function makeMeasuredPages(overrides: Partial<TiktokPagesStudy> = {}): TiktokPagesStudy {
  return {
    pages: MEASURED_BRANDS.map((entry) =>
      makeTiktokSavedPage({ item: entry.item, readAt: MEASURED_READ_AT }),
    ),
    profiles: [...MEASURED_BRANDS.map(makeMeasuredProfile), NOT_FOUND_PROFILE],
    posts: MEASURED_BRANDS.flatMap(makeMeasuredPosts),
    searches: [],
    insideVideos: [],
    ...overrides,
  }
}
