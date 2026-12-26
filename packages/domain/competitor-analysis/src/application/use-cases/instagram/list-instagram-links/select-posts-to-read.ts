import { readPostCodeDate } from '@domain/competitor-analysis/application/utils/read-post-code'
import type { InstagramHashtag } from '@domain/competitor-analysis/enterprise/entities/instagram-hashtag'
import {
  InstagramFormat,
  InstagramLink,
  InstagramLinkOrigin,
  InstagramSelectionReason,
} from '@domain/competitor-analysis/enterprise/entities/instagram-link'
import type { InstagramProfile } from '@domain/competitor-analysis/enterprise/entities/instagram-profile'
import type { InstagramTopic } from '@domain/competitor-analysis/enterprise/entities/instagram-topic'

const RECENT_MONTHS = 12
const COMPETITOR_RECENT_MONTHS = 6
const VIDEOS_PER_HASHTAG = 5
const VIDEOS_PER_CREATOR = 3
const POSTS_PER_COMPETITOR = 12
const TAGGED_VIDEOS_LIMIT = 48

export type InstagramPostSelectionReason = {
  topic: InstagramTopic | null
  origin: InstagramLinkOrigin
  source: string
  reason: InstagramSelectionReason
}

export type InstagramSelectedPost = {
  code: string
  reasons: InstagramPostSelectionReason[]
}

interface Input {
  links: InstagramLink[]
  profiles: InstagramProfile[]
  hashtags: InstagramHashtag[]
  collectionStartedAt: Date
}

type PostPick = {
  link: InstagramLink
  reason: InstagramSelectionReason
}

export function selectPostsToRead(input: Input): InstagramSelectedPost[] {
  const picks = [...pickFromHashtags(input), ...pickFromVideoTabs(input), ...pickFromTagged(input)]

  return groupByCode(picks, input.hashtags)
}

function pickFromHashtags(input: Input): PostPick[] {
  return groupBySource(input.links, InstagramLinkOrigin.HASHTAG).flatMap((grid) =>
    grid
      .filter((link) => isRecentVideo(link, input.collectionStartedAt))
      .slice(0, VIDEOS_PER_HASHTAG)
      .map((link) => ({ link, reason: InstagramSelectionReason.FIRST_VIDEOS_OF_HASHTAG })),
  )
}

function pickFromVideoTabs(input: Input): PostPick[] {
  const competitorHandles = new Set(
    input.profiles.filter((profile) => profile.competitorId).map((profile) => profile.handle),
  )

  return groupBySource(input.links, InstagramLinkOrigin.VIDEO_TAB).flatMap((tab) =>
    competitorHandles.has(tab[0].source)
      ? pickFromCompetitorTab(tab, input.collectionStartedAt)
      : pickFromCreatorTab(tab, input.collectionStartedAt),
  )
}

function pickFromCompetitorTab(tab: InstagramLink[], collectionStartedAt: Date): PostPick[] {
  return tab
    .filter((link) => isPublishedWithin(link, collectionStartedAt, COMPETITOR_RECENT_MONTHS))
    .sort((left, right) => readPublishedTime(right) - readPublishedTime(left))
    .slice(0, POSTS_PER_COMPETITOR)
    .map((link) => ({ link, reason: InstagramSelectionReason.RECENT_OF_COMPETITOR }))
}

function pickFromCreatorTab(tab: InstagramLink[], collectionStartedAt: Date): PostPick[] {
  return tab
    .filter((link) => isRecentVideo(link, collectionStartedAt) && link.videoTabViews !== null)
    .sort((left, right) => (right.videoTabViews ?? 0) - (left.videoTabViews ?? 0))
    .slice(0, VIDEOS_PER_CREATOR)
    .map((link) => ({ link, reason: InstagramSelectionReason.MOST_VIEWED_OF_CREATOR }))
}

function pickFromTagged(input: Input): PostPick[] {
  const grids = groupBySource(input.links, InstagramLinkOrigin.TAGGED).map((grid) =>
    grid.filter((link) => isRecentVideo(link, input.collectionStartedAt)),
  )
  const videos = grids.flat()
  const codes = rotateCodes(grids.map((grid) => grid.map((link) => link.code)))

  return codes.flatMap((code) =>
    videos
      .filter((link) => link.code === code)
      .map((link) => ({ link, reason: InstagramSelectionReason.TAGGED_COMPETITOR })),
  )
}

function rotateCodes(queues: string[][]): string[] {
  const chosen = new Set<string>()
  let pending = queues

  while (pending.length > 0) {
    pending = pending.filter((queue) => takeNextCode(queue, chosen))
  }

  return [...chosen]
}

function takeNextCode(queue: string[], chosen: Set<string>): boolean {
  const index = queue.findIndex((code) => !chosen.has(code))
  const canTake = index >= 0 && chosen.size < TAGGED_VIDEOS_LIMIT

  if (canTake) {
    chosen.add(queue[index])
    queue.splice(0, index + 1)
  }

  return canTake
}

function groupBySource(links: InstagramLink[], origin: InstagramLinkOrigin): InstagramLink[][] {
  const groups = new Map<string, InstagramLink[]>()
  const ordered = links
    .filter((link) => link.origin === origin)
    .sort(
      (left, right) => left.source.localeCompare(right.source) || left.position - right.position,
    )

  ordered.forEach((link) => groups.set(link.source, [...(groups.get(link.source) ?? []), link]))

  return [...groups.values()]
}

function isRecentVideo(link: InstagramLink, collectionStartedAt: Date): boolean {
  const isVideo = link.format === InstagramFormat.VIDEO

  return isVideo && isPublishedWithin(link, collectionStartedAt, RECENT_MONTHS)
}

function isPublishedWithin(link: InstagramLink, collectionStartedAt: Date, months: number): boolean {
  const since = new Date(collectionStartedAt)

  since.setUTCMonth(since.getUTCMonth() - months)

  return readPublishedTime(link) >= since.getTime()
}

function readPublishedTime(link: InstagramLink): number {
  return readPostCodeDate(link.code).getTime()
}

function groupByCode(picks: PostPick[], hashtags: InstagramHashtag[]): InstagramSelectedPost[] {
  const posts = new Map<string, InstagramSelectedPost>()

  picks.forEach(({ link, reason }) => {
    const post = posts.get(link.code) ?? { code: link.code, reasons: [] }

    post.reasons.push({
      topic: findTopic(link, hashtags),
      origin: link.origin,
      source: link.source,
      reason,
    })
    posts.set(link.code, post)
  })

  return [...posts.values()]
}

function findTopic(link: InstagramLink, hashtags: InstagramHashtag[]): InstagramTopic | null {
  if (link.origin !== InstagramLinkOrigin.HASHTAG) {
    return null
  }

  return hashtags.find((hashtag) => hashtag.tag === link.source)?.topic ?? null
}
