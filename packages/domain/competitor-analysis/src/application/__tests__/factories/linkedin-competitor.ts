import { createID } from '@domain/base'
import { some } from '@domain/competitor-analysis/application/__tests__/utils/some'
import {
  LinkedinCompetitorData,
  LinkedinCompetitorDataProps,
  LinkedinCompetitorPayload,
  LinkedinPost,
  LinkedinReading,
  LinkedinReadingAnswer,
} from '@domain/competitor-analysis/enterprise/entities/linkedin-competitor-data'

export function makeLinkedinPost(overrides: Partial<LinkedinPost> = {}): LinkedinPost {
  return {
    publishedAt: '2026-12-02',
    format: 'text',
    text: some.string(),
    textTruncated: false,
    links: [],
    hashtags: [],
    reactions: 10,
    comments: 2,
    reposts: 1,
    author: some.name(),
    isRepost: false,
    isPinned: false,
    url: `https://www.linkedin.com/feed/update/urn:li:activity:${some.string()}/`,
    ...overrides,
  }
}

export function makeLinkedinReadingAnswer(): LinkedinReadingAnswer {
  return { text: some.string(), kind: 'hypothesis' }
}

export function makeLinkedinReading(): LinkedinReading {
  return {
    format: makeLinkedinReadingAnswer(),
    topics: makeLinkedinReadingAnswer(),
    frequency: makeLinkedinReadingAnswer(),
    tone: makeLinkedinReadingAnswer(),
    cta: makeLinkedinReadingAnswer(),
    topPost: makeLinkedinReadingAnswer(),
  }
}

export function makeLinkedinCompetitorPayload(
  overrides: Partial<LinkedinCompetitorPayload> = {},
): LinkedinCompetitorPayload {
  return {
    schema: 'linkedin-competitor/1',
    collectedAt: '2026-12-06T15:20:00-03:00',
    competitor: some.name(),
    pageUrl: 'https://www.linkedin.com/company/example/',
    followers: 1000,
    status: 'complete',
    limits: { notes: [] },
    posts: [makeLinkedinPost()],
    reading: makeLinkedinReading(),
    ...overrides,
  }
}

export function makeLinkedinCompetitorData(
  overrides: Partial<LinkedinCompetitorDataProps> = {},
): LinkedinCompetitorData {
  const name = overrides.name ?? some.name()

  return LinkedinCompetitorData.create({
    projectId: createID(),
    name,
    normalizedName: name.trim().toLowerCase(),
    data: makeLinkedinCompetitorPayload({ competitor: name }),
    ...overrides,
  })
}
