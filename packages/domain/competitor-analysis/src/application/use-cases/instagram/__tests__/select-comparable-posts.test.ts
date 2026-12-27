import { describe, expect, it } from 'vitest'
import { makeCompetitor } from '@domain/competitor-analysis/application/__tests__/factories/competitor'
import { makeInstagramLink } from '@domain/competitor-analysis/application/__tests__/factories/instagram-link'
import { makeInstagramPost, makeInstagramPostTopic } from '@domain/competitor-analysis/application/__tests__/factories/instagram-post'
import { makeInstagramProfile } from '@domain/competitor-analysis/application/__tests__/factories/instagram-profile'
import { makePostCode } from '@domain/competitor-analysis/application/__tests__/utils/make-post-code'
import { selectComparablePosts } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/select-comparable-posts'
import {
  InstagramFormat,
  InstagramLinkOrigin,
} from '@domain/competitor-analysis/enterprise/entities/instagram-link'
import {
  InstagramAccountType,
  type InstagramPost,
} from '@domain/competitor-analysis/enterprise/entities/instagram-post'

const ACCOUNT = 'tldv.io'
const READ_AT = new Date('2026-12-26T15:33:38-03:00')
const competitor = makeCompetitor({ name: 'tl;dv', incorrect: false })
const profile = makeInstagramProfile({ handle: ACCOUNT, competitorId: competitor.id })

function state(overrides: Partial<InstagramPost> = {}, confirmed: boolean[] = []) {
  return {
    post: makeInstagramPost(overrides),
    topics: confirmed.map((isConfirmed) => makeInstagramPostTopic({ confirmed: isConfirmed })),
  }
}

function select(input: Partial<Parameters<typeof selectComparablePosts>[0]> = {}) {
  return selectComparablePosts({
    states: [],
    links: [],
    profiles: [profile],
    competitors: [competitor],
    ...input,
  })
}

function videoTab(videos: { publishedAt: string; views: number }[]) {
  return videos.map(({ publishedAt, views }, index) =>
    makeInstagramLink({
      origin: InstagramLinkOrigin.VIDEO_TAB,
      source: ACCOUNT,
      position: index + 1,
      code: makePostCode(publishedAt),
      videoTabViews: views,
      readAt: READ_AT,
    }),
  )
}

describe('selectComparablePosts', () => {
  it('keeps brand posts and posts with a confirmed topic', () => {
    const brandPost = state({ account: '@TLDV.io' })
    const libraryPost = state({ account: 'someone' }, [false, true])
    const leftOut = state({ account: 'someone' }, [false])

    const selected = select({ states: [brandPost, libraryPost, leftOut] })

    expect(selected.map(({ post }) => post.code)).toEqual([
      brandPost.post.code,
      libraryPost.post.code,
    ])
    expect(selected.map(({ isInLibrary }) => isInLibrary)).toEqual([false, true])
  })

  it('takes the competitor profile over the account type', () => {
    const [post] = select({
      states: [state({ account: ACCOUNT, accountType: InstagramAccountType.CREATOR })],
    })

    expect(post.group).toBe('brand')
    expect(post.brand).toEqual({ competitorId: competitor.id.toValue(), name: 'tl;dv' })
  })

  it.each([
    [InstagramAccountType.CREATOR, 'creator'],
    [InstagramAccountType.COMPANY, 'company'],
    [InstagramAccountType.BRAND, 'company'],
    [null, null],
  ])('reads the account type %s of another account as %s', (accountType, group) => {
    const [post] = select({ states: [state({ account: 'someone', accountType }, [true])] })

    expect(post).toMatchObject({ group, brand: null })
  })

  it('does not count a competitor marked as incorrect as a brand', () => {
    const incorrect = makeCompetitor({ incorrect: true })
    const linked = makeInstagramProfile({ handle: 'wrong', competitorId: incorrect.id })

    const [post] = select({
      states: [state({ account: 'wrong', accountType: InstagramAccountType.BRAND }, [true])],
      profiles: [linked],
      competitors: [incorrect],
    })

    expect(post).toMatchObject({ group: 'company', brand: null })
  })

  it('watches only videos that have an opening', () => {
    const reading = makeInstagramPost().claudeReading
    const states = [
      state({ account: ACCOUNT }),
      state({ account: ACCOUNT, claudeReading: { ...reading, opening: null } }),
      state({ account: ACCOUNT, format: InstagramFormat.PHOTO, claudeReading: reading }),
    ]

    expect(select({ states }).map(({ isWatchedVideo }) => isWatchedVideo)).toEqual([
      true,
      false,
      false,
    ])
  })

  it('leaves recent and pinned videos without times normal', () => {
    const links = videoTab([
      { publishedAt: '2026-05-01T12:00:00Z', views: 9000 },
      { publishedAt: '2026-12-22T12:00:00Z', views: 8000 },
      { publishedAt: '2026-11-01T12:00:00Z', views: 3000 },
      { publishedAt: '2026-10-01T12:00:00Z', views: 1000 },
      { publishedAt: '2026-09-01T12:00:00Z', views: 1000 },
      { publishedAt: '2026-08-01T12:00:00Z', views: 1000 },
      { publishedAt: '2026-07-01T12:00:00Z', views: 1000 },
      { publishedAt: '2026-06-01T12:00:00Z', views: 1000 },
    ])
    const facts = { ...makeInstagramPost().facts, publicPageViews: null }
    const [pinned, recent, comparable] = links.map(({ code }) =>
      state({ account: ACCOUNT, code, facts }),
    )

    const selected = select({ states: [pinned, recent, comparable], links })

    expect(selected.map(({ timesNormal }) => timesNormal)).toEqual([null, null, 3])
  })
})
