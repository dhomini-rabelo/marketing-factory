import { ID } from '@domain/base'
import { normalizeInstagramHandle } from '@domain/competitor-analysis/application/utils/normalize-instagram-handle'
import { normalizeInstagramSubject } from '@domain/competitor-analysis/application/utils/normalize-instagram-subject'
import { removeRepeated } from '@domain/competitor-analysis/application/utils/remove-repeated'
import type { InstagramPostDelivery } from '@domain/competitor-analysis/application/use-cases/instagram/save-instagram-post/instagram-post-delivery'
import type {
  InstagramClaudeReading,
  InstagramPost,
  InstagramPostFacts,
} from '@domain/competitor-analysis/enterprise/entities/instagram-post'

const EMPTY_FACTS: InstagramPostFacts = {
  followers: null,
  publicPageViews: null,
  likes: null,
  comments: null,
  durationSeconds: null,
  firstSentence: null,
  caption: null,
  captionHashtags: null,
  mentionedBrands: null,
  screenText: null,
  whatHappens: null,
  ending: null,
  speechLanguage: null,
  speech: null,
  asksForWordComment: null,
}

const EMPTY_CLAUDE_READING: InstagramClaudeReading = {
  openingType: null,
  opening: null,
  structure: null,
  whyItWorked: null,
  comparedWith: null,
  tone: null,
  usesHumor: null,
  videoKind: null,
  productMoment: null,
  whoAppears: null,
  speechOrText: null,
  endingType: null,
  narrowSubjects: null,
}

export function buildInstagramPost(input: {
  collectionId: ID
  code: string
  delivery: InstagramPostDelivery
}): InstagramPost {
  const { collectionId, code, delivery } = input
  const readAt = new Date(delivery.readAt)
  const facts = fillFields(EMPTY_FACTS, delivery.facts ?? {})
  const dateOfReading = (value: number | null) => (value === null ? null : readAt)

  return {
    collectionId,
    code,
    link: delivery.link,
    account: delivery.account ? normalizeInstagramHandle(delivery.account) : null,
    accountType: delivery.accountType ?? null,
    language: delivery.language ?? null,
    publishedAt: new Date(delivery.publishedAt),
    publishedAtSource: delivery.publishedAtSource,
    format: delivery.format,
    readAt,
    unavailableSince: delivery.unavailableSince ? new Date(delivery.unavailableSince) : null,
    facts,
    claudeReading: buildClaudeReading(delivery.claudeReading ?? {}),
    followersReadAt: dateOfReading(facts.followers),
    publicPageViewsReadAt: dateOfReading(facts.publicPageViews),
    likesReadAt: dateOfReading(facts.likes),
    commentsReadAt: dateOfReading(facts.comments),
    notMeasured: delivery.notMeasured ?? {},
  }
}

function buildClaudeReading(delivered: Partial<InstagramClaudeReading>): InstagramClaudeReading {
  const claudeReading = fillFields(EMPTY_CLAUDE_READING, delivered)
  const { narrowSubjects } = claudeReading

  return {
    ...claudeReading,
    narrowSubjects:
      narrowSubjects && removeRepeated(narrowSubjects.map(normalizeInstagramSubject)),
  }
}

function fillFields<Fields extends object>(empty: Fields, delivered: Partial<Fields>): Fields {
  const keys = Object.keys(empty) as (keyof Fields)[]

  return Object.fromEntries(keys.map((key) => [key, delivered[key] ?? null])) as Fields
}
