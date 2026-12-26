import type { InstagramPostState } from '@domain/competitor-analysis/application/repositories/instagram-post'
import {
  InstagramPostMetrics,
  calculatePostMetrics,
  readAccountTab,
} from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-library/calculate-post-metrics'
import {
  InstagramLink,
  InstagramLinkOrigin,
} from '@domain/competitor-analysis/enterprise/entities/instagram-link'
import {
  InstagramPost,
  InstagramTimesNormalReason,
} from '@domain/competitor-analysis/enterprise/entities/instagram-post'

export type InstagramVideoTabViews = {
  value: number | null
  readAt: Date | null
  handle: string | null
  reason: string | null
}

export type InstagramDescribedPost = InstagramPostState & {
  metrics: InstagramPostMetrics
  videoTabViews: InstagramVideoTabViews
}

interface Input {
  state: InstagramPostState
  posts: InstagramPostState[]
  links: InstagramLink[]
}

export function describeInstagramPost({ state, posts, links }: Input): InstagramDescribedPost {
  const { post } = state

  return {
    ...state,
    metrics: calculatePostMetrics({ post, posts: posts.map((other) => other.post), links }),
    videoTabViews: readVideoTabViews({ post, links }),
  }
}

function readVideoTabViews(input: {
  post: InstagramPost
  links: InstagramLink[]
}): InstagramVideoTabViews {
  const tab = readAccountTab(input)
  const link = tab.find(({ code }) => code === input.post.code) ?? findInOtherVideoTabs(input)

  if (!link) {
    const reason =
      tab.length === 0
        ? InstagramTimesNormalReason.VIDEO_TAB_NOT_READ
        : InstagramTimesNormalReason.NOT_IN_VIDEO_TAB

    return { value: null, readAt: null, handle: null, reason }
  }

  const wasMeasured = link.videoTabViews !== null

  return {
    value: link.videoTabViews,
    readAt: wasMeasured ? link.readAt : null,
    handle: link.source,
    reason: wasMeasured ? null : link.videoTabViewsReason,
  }
}

function findInOtherVideoTabs({
  post,
  links,
}: {
  post: InstagramPost
  links: InstagramLink[]
}): InstagramLink | undefined {
  const sightings = links.filter(
    (link) => link.origin === InstagramLinkOrigin.VIDEO_TAB && link.code === post.code,
  )
  const [newestMeasured] = sightings.sort(compareByMeasurementAndRecency)

  return newestMeasured
}

function compareByMeasurementAndRecency(left: InstagramLink, right: InstagramLink): number {
  return (
    Number(right.videoTabViews !== null) - Number(left.videoTabViews !== null) ||
    right.readAt.getTime() - left.readAt.getTime() ||
    left.source.localeCompare(right.source)
  )
}
