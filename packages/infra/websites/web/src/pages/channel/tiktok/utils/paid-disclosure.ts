import type { TiktokPagesStudy, TiktokPost } from '@/api/models/tiktok-round-data'

export enum PaidDisclosure {
  DECLARED = 'declared',
  NOT_SEEN = 'not-seen',
  NOT_CHECKED = 'not-checked',
}

export type DisclosureReading = { status: PaidDisclosure; hashtag: string | null }

const PAID_HASHTAGS = ['#publi', '#publicidade', '#parceriapaga', '#ad', '#sponsored']

const DISCLOSURE_TEXTS: Record<PaidDisclosure, string> = {
  [PaidDisclosure.DECLARED]: 'publi declarada pelo selo',
  [PaidDisclosure.NOT_SEEN]: 'sem aviso de publi visto',
  [PaidDisclosure.NOT_CHECKED]: 'publi não conferida',
}

function findPaidHashtag(hashtags: string[]): string | null {
  const written = hashtags.map((hashtag) => `#${hashtag.replace(/^#/, '').toLowerCase()}`)

  return written.find((hashtag) => PAID_HASHTAGS.includes(hashtag)) ?? null
}

export function readPaidDisclosure(study: TiktokPagesStudy, post: TiktokPost): DisclosureReading {
  const labelsSeen = study.insideVideos
    .filter((inside) => inside.videoId === post.videoId)
    .map((inside) => inside.paidLabelSeen)

  if (labelsSeen.includes(true)) return { status: PaidDisclosure.DECLARED, hashtag: null }

  const hashtag = findPaidHashtag(post.hashtags)

  if (hashtag !== null) return { status: PaidDisclosure.DECLARED, hashtag }

  const status = labelsSeen.includes(false) ? PaidDisclosure.NOT_SEEN : PaidDisclosure.NOT_CHECKED

  return { status, hashtag: null }
}

export function describeDisclosure({ status, hashtag }: DisclosureReading): string {
  return hashtag === null ? DISCLOSURE_TEXTS[status] : `publi declarada por hashtag (${hashtag})`
}
