import { createID } from '@domain/base'
import { some } from '@domain/competitor-analysis/application/__tests__/utils/some'
import { InstagramFormat } from '@domain/competitor-analysis/enterprise/entities/instagram-link'
import {
  InstagramAccountType,
  InstagramEndingType,
  InstagramPost,
  InstagramPostTopic,
  InstagramProductMoment,
  InstagramPublishedAtSource,
  InstagramSpeechOrText,
  InstagramTone,
  InstagramTopicOrigin,
  InstagramVideoKind,
  InstagramWhoAppears,
} from '@domain/competitor-analysis/enterprise/entities/instagram-post'
import { InstagramLanguage } from '@domain/competitor-analysis/enterprise/entities/instagram-profile'
import { InstagramTopic } from '@domain/competitor-analysis/enterprise/entities/instagram-topic'

const CODE_LENGTH = 11

export function makeInstagramPost(overrides: Partial<InstagramPost> = {}): InstagramPost {
  const code = some.string().slice(0, CODE_LENGTH)
  const readAt = new Date('2026-12-26T16:10:00-03:00')

  return {
    collectionId: createID(),
    code,
    link: `https://www.instagram.com/p/${code}/`,
    account: some.string(),
    accountType: InstagramAccountType.CREATOR,
    language: InstagramLanguage.ENGLISH,
    publishedAt: new Date('2026-11-24'),
    publishedAtSource: InstagramPublishedAtSource.LINK_CODE,
    format: InstagramFormat.VIDEO,
    readAt,
    unavailableSince: null,
    facts: {
      followers: 56700,
      publicPageViews: 954000,
      likes: 54300,
      comments: 8115,
      durationSeconds: 42.1,
      firstSentence: some.string(),
      caption: some.string(),
      captionHashtags: [],
      mentionedBrands: [],
      screenText: some.string(),
      whatHappens: some.string(),
      ending: some.string(),
      speechLanguage: 'en',
      speech: [],
      asksForWordComment: false,
    },
    claudeReading: {
      openingType: some.string(),
      opening: some.string(),
      structure: some.string(),
      whyItWorked: some.string(),
      comparedWith: some.string(),
      tone: InstagramTone.DIDACTIC,
      usesHumor: false,
      videoKind: InstagramVideoKind.DEMO,
      productMoment: InstagramProductMoment.BEFORE_END,
      whoAppears: InstagramWhoAppears.ONE_PERSON,
      speechOrText: InstagramSpeechOrText.SPEECH_AND_TEXT,
      endingType: InstagramEndingType.FREE_TRIAL,
      narrowSubjects: [],
    },
    followersReadAt: readAt,
    publicPageViewsReadAt: readAt,
    likesReadAt: readAt,
    commentsReadAt: readAt,
    notMeasured: {},
    ...overrides,
  }
}

export function makeInstagramPostTopic(
  overrides: Partial<InstagramPostTopic> = {},
): InstagramPostTopic {
  return {
    collectionId: createID(),
    code: some.string().slice(0, CODE_LENGTH),
    topic: InstagramTopic.AI_MEETING_NOTES,
    confirmed: true,
    reason: some.string(),
    origin: InstagramTopicOrigin.HASHTAG,
    source: 'meetingnotes',
    ...overrides,
  }
}
