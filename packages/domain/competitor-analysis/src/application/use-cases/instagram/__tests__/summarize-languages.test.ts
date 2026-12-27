import { makeInstagramComparablePost } from '@domain/competitor-analysis/application/__tests__/factories/instagram-comparable-post'
import { summarizeLanguages } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/summarize-languages'
import { InstagramFormat } from '@domain/competitor-analysis/enterprise/entities/instagram-link'
import {
  InstagramTone,
  InstagramVideoKind,
  InstagramWhoAppears,
} from '@domain/competitor-analysis/enterprise/entities/instagram-post'
import { InstagramLanguage } from '@domain/competitor-analysis/enterprise/entities/instagram-profile'
import { describe, expect, it } from 'vitest'

const tldv = { competitorId: 'tldv', name: 'tl;dv' }
const unclassified = { tone: null, videoKind: null, whoAppears: null }

function makeLink(code: string) {
  return `https://instagram.com/reel/${code}`
}

function makeVideo(
  code: string,
  language: InstagramLanguage | null,
  overrides: Parameters<typeof makeInstagramComparablePost>[0] = {},
) {
  return makeInstagramComparablePost({
    post: { code, link: makeLink(code), language, format: InstagramFormat.VIDEO },
    reading: unclassified,
    ...overrides,
  })
}

describe('summarizeLanguages', () => {
  it('always returns Portuguese and English and leaves other languages out', () => {
    const languages = summarizeLanguages([
      makeVideo('other', InstagramLanguage.OTHER),
      makeVideo('unknown', null),
    ])

    expect(languages).toEqual([
      {
        language: InstagramLanguage.PORTUGUESE,
        readPosts: 0,
        watchedVideos: 0,
        brandPosts: 0,
        rows: [],
      },
      {
        language: InstagramLanguage.ENGLISH,
        readPosts: 0,
        watchedVideos: 0,
        brandPosts: 0,
        rows: [],
      },
    ])
  })

  it('totals the read posts, watched videos and brand posts of each language', () => {
    const languages = summarizeLanguages([
      makeVideo('brand', InstagramLanguage.PORTUGUESE, { brand: tldv }),
      makeVideo('creator', InstagramLanguage.PORTUGUESE),
      makeVideo('image', InstagramLanguage.PORTUGUESE, { isWatchedVideo: false }),
      makeVideo('english', InstagramLanguage.ENGLISH),
    ])

    expect(languages).toEqual([
      expect.objectContaining({ readPosts: 3, watchedVideos: 2, brandPosts: 1 }),
      expect.objectContaining({ readPosts: 1, watchedVideos: 1, brandPosts: 0 }),
    ])
  })

  it('counts the formats of brand posts only', () => {
    const [portuguese] = summarizeLanguages([
      makeVideo('brand', InstagramLanguage.PORTUGUESE, {
        brand: tldv,
        isWatchedVideo: false,
      }),
      makeVideo('creator', InstagramLanguage.PORTUGUESE, { isWatchedVideo: false }),
    ])

    expect(portuguese.rows).toEqual([
      {
        kind: 'format',
        option: InstagramFormat.VIDEO,
        count: 1,
        total: 1,
        example: { code: 'brand', link: makeLink('brand') },
      },
    ])
  })

  it('counts tone, video kind and who appears of watched videos with one example each', () => {
    const reading = {
      tone: InstagramTone.HUMOR,
      videoKind: InstagramVideoKind.SKIT,
      whoAppears: InstagramWhoAppears.ONE_PERSON,
    }

    const [, english] = summarizeLanguages([
      makeVideo('weak', InstagramLanguage.ENGLISH, { reading, timesNormal: 1 }),
      makeVideo('strong', InstagramLanguage.ENGLISH, { reading, timesNormal: 7 }),
      makeVideo('image', InstagramLanguage.ENGLISH, { reading, isWatchedVideo: false }),
    ])

    const example = { code: 'strong', link: makeLink('strong') }

    expect(english.rows).toEqual([
      { kind: 'tone', option: InstagramTone.HUMOR, count: 2, total: 2, example },
      { kind: 'video-kind', option: InstagramVideoKind.SKIT, count: 2, total: 2, example },
      { kind: 'who-appears', option: InstagramWhoAppears.ONE_PERSON, count: 2, total: 2, example },
    ])
  })

  it('bases each row on the posts with that note filled', () => {
    const video = (code: string, tone: InstagramTone | null) =>
      makeVideo(code, InstagramLanguage.ENGLISH, {
        brand: tldv,
        reading: { ...unclassified, tone },
      })

    const [, english] = summarizeLanguages([
      video('humor', InstagramTone.HUMOR),
      video('didactic', InstagramTone.DIDACTIC),
      video('unclassified', null),
    ])

    expect(english.rows).toEqual([
      expect.objectContaining({ kind: 'format', count: 3, total: 3 }),
      expect.objectContaining({ kind: 'tone', option: InstagramTone.HUMOR, count: 1, total: 2 }),
      expect.objectContaining({ kind: 'tone', option: InstagramTone.DIDACTIC, count: 1, total: 2 }),
    ])
  })
})
