import { calculateMedian } from '@domain/competitor-analysis/application/utils/calculate-median'
import { readPostCodeDate } from '@domain/competitor-analysis/application/utils/read-post-code'
import type { InstagramPostState } from '@domain/competitor-analysis/application/repositories/instagram-post'
import {
  calculatePostMetrics,
  readWholeTabNormalViews,
} from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-library/calculate-post-metrics'
import { hasConfirmedTopic } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-library/summarize-topic'
import {
  InstagramCreator,
  InstagramCreatorFollowersOrigin,
  InstagramCreatorUnmeasuredReason,
  InstagramCreatorVideoExclusion,
} from '@domain/competitor-analysis/enterprise/entities/instagram-creator'
import {
  InstagramFormat,
  InstagramLink,
  InstagramLinkOrigin,
} from '@domain/competitor-analysis/enterprise/entities/instagram-link'
import {
  InstagramPost,
  InstagramTimesNormalMark,
  InstagramTimesNormalReason,
  InstagramTopicOrigin,
} from '@domain/competitor-analysis/enterprise/entities/instagram-post'
import type { InstagramProfile } from '@domain/competitor-analysis/enterprise/entities/instagram-profile'
import { INSTAGRAM_CATEGORY_TOPICS } from '@domain/competitor-analysis/enterprise/entities/instagram-topic'

const MINIMUM_HABITUAL_VIDEOS = 5

const ORIGINS_THAT_COUNT = [InstagramTopicOrigin.HASHTAG, InstagramTopicOrigin.TAGGED]

export type InstagramCreatorFollowersReading = {
  value: number
  asPublished: string | null
  readAt: Date
  sourceUrl: string | null
  dateOnSource: string | null
  isInstagramOnly: true
  origin: InstagramCreatorFollowersOrigin
}

export type InstagramCreatorHabitualViews = {
  median: number
  lowest: number
  highest: number
  measuredVideos: number
}

export type InstagramCreatorLastVideo = {
  publishedAt: Date
  tabReadAt: Date
}

export type InstagramCreatorVideo = {
  code: string
  timesNormal: number | null
  reason: InstagramTimesNormalReason | InstagramCreatorVideoExclusionReason | null
}

type InstagramCreatorVideoExclusionReason =
  | InstagramCreatorVideoExclusion
  | InstagramTimesNormalMark

export type InstagramDescribedCreator = {
  creator: InstagramCreator
  followers: InstagramCreatorFollowersReading | null
  habitualViews: InstagramCreatorHabitualViews | null
  lastVideo: InstagramCreatorLastVideo | null
  citedTools: string[]
  videos: InstagramCreatorVideo[]
  isInLibrary: boolean
  notMeasured: Record<string, string>
}

interface Input {
  creator: InstagramCreator
  states: InstagramPostState[]
  links: InstagramLink[]
  profiles: InstagramProfile[]
  chosenCodes: Set<string>
}

type Measure<Value> = {
  value: Value
  reason: string | null
}

export function describeInstagramCreator(input: Input): InstagramDescribedCreator {
  const accountStates = input.states.filter(({ post }) => post.account === input.creator.handle)
  const libraryStates = accountStates.filter(hasConfirmedTopic)
  const tab = readVideoTab(input)
  const followers = readFollowers(input, accountStates)
  const habitualViews = readHabitualViews(tab, input.states)
  const lastVideo = readLastVideo(tab)
  const citedTools = readCitedTools(libraryStates)
  const videos = readVideos(input, libraryStates)

  return {
    creator: input.creator,
    followers,
    habitualViews: habitualViews.value,
    lastVideo: lastVideo.value,
    citedTools: citedTools.value,
    videos,
    isInLibrary: videos.length > 0,
    notMeasured: readNotMeasured({
      creator: input.creator,
      hasFollowers: followers !== null,
      reasons: {
        habitualViews: habitualViews.reason,
        lastVideo: lastVideo.reason,
        citedTools: citedTools.reason,
      },
    }),
  }
}

function readVideoTab({ creator, links }: Input): InstagramLink[] {
  return links
    .filter(
      (link) => link.origin === InstagramLinkOrigin.VIDEO_TAB && link.source === creator.handle,
    )
    .sort((left, right) => left.position - right.position)
}

function readFollowers(
  input: Input,
  accountStates: InstagramPostState[],
): InstagramCreatorFollowersReading | null {
  const candidates = [
    ...readDeliveredFollowers(input.creator),
    ...readProfileFollowers(input),
    ...accountStates.flatMap(({ post }) => readPostFollowers(post)),
  ]
  const [newest] = candidates.sort((left, right) => right.readAt.getTime() - left.readAt.getTime())

  return newest ?? null
}

function readDeliveredFollowers({ followers }: InstagramCreator): InstagramCreatorFollowersReading[] {
  return followers ? [{ ...followers, origin: InstagramCreatorFollowersOrigin.DELIVERY }] : []
}

function readProfileFollowers({ creator, profiles }: Input): InstagramCreatorFollowersReading[] {
  const profile = profiles.find(({ handle }) => handle === creator.handle)

  if (!profile || profile.followers === null || profile.followersReadAt === null) {
    return []
  }

  return [
    {
      value: profile.followers,
      asPublished: null,
      readAt: profile.followersReadAt,
      sourceUrl: profile.followersSource,
      dateOnSource: null,
      isInstagramOnly: true,
      origin: InstagramCreatorFollowersOrigin.PROFILE,
    },
  ]
}

function readPostFollowers(post: InstagramPost): InstagramCreatorFollowersReading[] {
  if (post.facts.followers === null || post.followersReadAt === null) {
    return []
  }

  return [
    {
      value: post.facts.followers,
      asPublished: null,
      readAt: post.followersReadAt,
      sourceUrl: post.link,
      dateOnSource: null,
      isInstagramOnly: true,
      origin: InstagramCreatorFollowersOrigin.POST,
    },
  ]
}

function readHabitualViews(
  tab: InstagramLink[],
  states: InstagramPostState[],
): Measure<InstagramCreatorHabitualViews | null> {
  if (tab.length === 0) {
    return { value: null, reason: InstagramTimesNormalReason.VIDEO_TAB_NOT_READ }
  }

  const views = readWholeTabNormalViews(
    tab,
    states.map(({ post }) => post),
  )

  if (views.length < MINIMUM_HABITUAL_VIDEOS) {
    return { value: null, reason: InstagramTimesNormalReason.FEWER_THAN_FIVE_OTHER_VIDEOS }
  }

  return {
    value: {
      median: calculateMedian(views),
      lowest: Math.min(...views),
      highest: Math.max(...views),
      measuredVideos: views.length,
    },
    reason: null,
  }
}

function readLastVideo(tab: InstagramLink[]): Measure<InstagramCreatorLastVideo | null> {
  if (tab.length === 0) {
    return { value: null, reason: InstagramTimesNormalReason.VIDEO_TAB_NOT_READ }
  }

  return {
    value: {
      publishedAt: new Date(
        Math.max(...tab.map((link) => readPostCodeDate(link.code).getTime())),
      ),
      tabReadAt: new Date(Math.max(...tab.map((link) => link.readAt.getTime()))),
    },
    reason: null,
  }
}

function readCitedTools(libraryStates: InstagramPostState[]): Measure<string[]> {
  if (libraryStates.length === 0) {
    return { value: [], reason: InstagramCreatorUnmeasuredReason.NO_LIBRARY_POSTS }
  }

  const measured = libraryStates.flatMap(({ post }) =>
    post.facts.mentionedBrands === null ? [] : [post.facts.mentionedBrands],
  )

  if (measured.length === 0) {
    return { value: [], reason: InstagramCreatorUnmeasuredReason.MENTIONED_BRANDS_NOT_MEASURED }
  }

  return { value: [...new Set(measured.flat())].sort(), reason: null }
}

function readVideos(input: Input, libraryStates: InstagramPostState[]): InstagramCreatorVideo[] {
  return libraryStates
    .filter(({ post }) => post.format === InstagramFormat.VIDEO)
    .filter(({ topics }) =>
      topics.some((entry) => entry.confirmed && INSTAGRAM_CATEGORY_TOPICS.includes(entry.topic)),
    )
    .sort((left, right) => right.post.publishedAt.getTime() - left.post.publishedAt.getTime())
    .map((state) => describeVideo(input, state))
}

function describeVideo(input: Input, { post, topics }: InstagramPostState): InstagramCreatorVideo {
  if (input.chosenCodes.has(post.code)) {
    return excludeVideo(post.code, InstagramCreatorVideoExclusion.CHOSEN_FROM_VIDEO_TAB)
  }

  const wasFoundByHashtagOrTagged = topics.some(
    (entry) => entry.confirmed && ORIGINS_THAT_COUNT.includes(entry.origin),
  )

  if (!wasFoundByHashtagOrTagged) {
    return excludeVideo(post.code, InstagramCreatorVideoExclusion.NOT_FOUND_BY_HASHTAG_OR_TAGGED)
  }

  const metrics = calculatePostMetrics({
    post,
    posts: input.states.map((state) => state.post),
    links: input.links,
  })

  if (metrics.timesNormalMark) {
    return excludeVideo(post.code, metrics.timesNormalMark)
  }

  return { code: post.code, timesNormal: metrics.timesNormal, reason: metrics.timesNormalReason }
}

function excludeVideo(code: string, reason: InstagramCreatorVideoExclusionReason): InstagramCreatorVideo {
  return { code, timesNormal: null, reason }
}

function readNotMeasured(input: {
  creator: InstagramCreator
  hasFollowers: boolean
  reasons: Record<string, string | null>
}): Record<string, string> {
  const delivered = Object.entries(input.creator.notMeasured).filter(
    ([field]) => !(input.hasFollowers && field === 'followers'),
  )
  const calculated = Object.entries(input.reasons).flatMap(([field, reason]) =>
    reason === null ? [] : [[field, reason]],
  )

  return Object.fromEntries([...delivered, ...calculated])
}
