import { makeInstagramPost } from '@domain/competitor-analysis/application/__tests__/factories/instagram-post'
import type { InstagramComparablePost } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/select-comparable-posts'
import {
  type InstagramClaudeReading,
  InstagramOpeningType,
  type InstagramPost,
  type InstagramPostFacts,
} from '@domain/competitor-analysis/enterprise/entities/instagram-post'

type Overrides = Partial<Omit<InstagramComparablePost, 'post'>> & {
  post?: Partial<InstagramPost>
  facts?: Partial<InstagramPostFacts>
  reading?: Partial<InstagramClaudeReading>
}

export function makeInstagramComparablePost({
  post,
  facts,
  reading,
  ...overrides
}: Overrides = {}): InstagramComparablePost {
  const base = makeInstagramPost(post)

  return {
    post: {
      ...base,
      facts: { ...base.facts, ...facts },
      claudeReading: {
        ...base.claudeReading,
        openingType: InstagramOpeningType.QUESTION,
        ...reading,
      },
    },
    brand: null,
    group: overrides.brand ? 'brand' : 'creator',
    isInLibrary: true,
    isWatchedVideo: true,
    timesNormal: null,
    ...overrides,
  }
}
