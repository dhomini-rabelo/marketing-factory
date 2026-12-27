import type { InstagramPostState } from '@domain/competitor-analysis/application/repositories/instagram-post'
import { calculatePostMetrics } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-library/calculate-post-metrics'
import { hasConfirmedTopic } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-library/summarize-topic'
import { normalizeInstagramHandle } from '@domain/competitor-analysis/application/utils/normalize-instagram-handle'
import type { Competitor } from '@domain/competitor-analysis/enterprise/entities/competitor'
import {
  InstagramFormat,
  type InstagramLink,
} from '@domain/competitor-analysis/enterprise/entities/instagram-link'
import {
  InstagramAccountType,
  type InstagramPost,
} from '@domain/competitor-analysis/enterprise/entities/instagram-post'
import type { InstagramProfile } from '@domain/competitor-analysis/enterprise/entities/instagram-profile'

export type InstagramComparableBrand = { competitorId: string; name: string }

export type InstagramComparablePost = {
  post: InstagramPost
  brand: InstagramComparableBrand | null
  group: 'brand' | 'creator' | 'company' | null
  isInLibrary: boolean
  isWatchedVideo: boolean
  timesNormal: number | null
}

export type InstagramBrandPost = InstagramComparablePost & { brand: InstagramComparableBrand }

export type InstagramComparableBrandVideo = InstagramBrandPost & { timesNormal: number }

export function selectComparablePosts(input: {
  states: InstagramPostState[]
  links: InstagramLink[]
  profiles: InstagramProfile[]
  competitors: Competitor[]
}): InstagramComparablePost[] {
  const posts = input.states.map((state) => state.post)
  const brands = readBrandsByAccount(input)

  return input.states.flatMap((state) => {
    const { post } = state
    const brand =
      post.account === null ? null : (brands.get(normalizeInstagramHandle(post.account)) ?? null)
    const isInLibrary = hasConfirmedTopic(state)

    if (!brand && !isInLibrary) {
      return []
    }

    const metrics = calculatePostMetrics({ post, posts, links: input.links })

    return [
      {
        post,
        brand,
        group: brand ? 'brand' : readOtherGroup(post),
        isInLibrary,
        isWatchedVideo:
          post.format === InstagramFormat.VIDEO && post.claudeReading.opening !== null,
        timesNormal: metrics.timesNormalMark === null ? metrics.timesNormal : null,
      },
    ]
  })
}

export function isBrandPost(post: InstagramComparablePost): post is InstagramBrandPost {
  return post.brand !== null
}

export function isComparableBrandVideo(
  post: InstagramComparablePost,
): post is InstagramComparableBrandVideo {
  return (
    isBrandPost(post) && post.post.format === InstagramFormat.VIDEO && post.timesNormal !== null
  )
}

function readBrandsByAccount({
  profiles,
  competitors,
}: {
  profiles: InstagramProfile[]
  competitors: Competitor[]
}): Map<string, InstagramComparableBrand> {
  const names = new Map(
    competitors
      .filter((competitor) => !competitor.props.incorrect)
      .map((competitor) => [competitor.id.toValue(), competitor.props.name]),
  )

  return new Map(
    profiles.flatMap((profile) => {
      const competitorId = profile.competitorId?.toValue()
      const name = competitorId === undefined ? undefined : names.get(competitorId)

      return competitorId === undefined || name === undefined
        ? []
        : [[normalizeInstagramHandle(profile.handle), { competitorId, name }] as const]
    }),
  )
}

function readOtherGroup({ accountType }: InstagramPost): InstagramComparablePost['group'] {
  if (accountType === null) {
    return null
  }

  return accountType === InstagramAccountType.CREATOR ? 'creator' : 'company'
}
