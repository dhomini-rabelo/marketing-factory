import { makeInstagramComparablePost } from '@domain/competitor-analysis/application/__tests__/factories/instagram-comparable-post'
import {
  makeInstagramComment,
  makeInstagramCommentReading,
} from '@domain/competitor-analysis/application/__tests__/factories/instagram-comment-reading'
import { compareProductMoments } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/compare-product-moments'
import { InstagramProductMoment } from '@domain/competitor-analysis/enterprise/entities/instagram-post'
import { describe, expect, it } from 'vitest'

const tldv = { competitorId: 'tldv', name: 'tl;dv' }

function makeVideo(
  code: string,
  overrides: Parameters<typeof makeInstagramComparablePost>[0] = {},
) {
  return makeInstagramComparablePost({
    post: { code, account: code },
    reading: { productMoment: InstagramProductMoment.BEFORE_END },
    ...overrides,
  })
}

function makeRatedVideo(code: string, comments: number | null, publicPageViews: number | null) {
  return makeVideo(code, { facts: { comments, publicPageViews } })
}

function findBeforeEnd(input: Parameters<typeof compareProductMoments>[0]) {
  return compareProductMoments(input).groups.find(
    (group) => group.productMoment === InstagramProductMoment.BEFORE_END,
  )
}

function makeReadingWithComments(code: string, total: number, mentioningTool: number) {
  return makeInstagramCommentReading({
    code,
    comments: Array.from({ length: total }, (_, index) =>
      makeInstagramComment({
        number: index + 1,
        toolMentioned: index < mentioningTool ? 'tl;dv' : null,
      }),
    ),
  })
}

describe('compareProductMoments', () => {
  it('always returns the three groups with their videos and accounts', () => {
    const product = compareProductMoments({
      posts: [
        makeVideo('none', { reading: { productMoment: InstagramProductMoment.NONE } }),
        makeVideo('first', { post: { code: 'first', account: '@Conta' } }),
        makeVideo('second', { post: { code: 'second', account: 'conta' }, group: null }),
        makeVideo('unread', { reading: { productMoment: null } }),
        makeVideo('image', { isWatchedVideo: false }),
      ],
      readings: [],
    })

    expect(
      product.groups.map(({ productMoment, videos, accounts }) => ({
        productMoment,
        videos,
        accounts,
      })),
    ).toEqual([
      { productMoment: InstagramProductMoment.NONE, videos: ['none'], accounts: 1 },
      { productMoment: InstagramProductMoment.ONLY_AT_END, videos: [], accounts: 0 },
      {
        productMoment: InstagramProductMoment.BEFORE_END,
        videos: ['first', 'second'],
        accounts: 1,
      },
    ])
    expect(product.unclassifiedVideos).toBe(1)
  })

  it('takes the typical times normal only from the brand videos', () => {
    const brandVideos = [1, 2, 3, 4, 5].map((timesNormal) =>
      makeVideo(`brand-${timesNormal}`, { brand: tldv, timesNormal }),
    )

    const group = findBeforeEnd({
      posts: [...brandVideos, makeVideo('creator', { timesNormal: 40 })],
      readings: [],
    })

    expect(group).toMatchObject({ typicalTimesNormal: 3, comparableVideos: 5 })
  })

  it('takes the median of comments per thousand views of five measured videos', () => {
    const measured = [1, 2, 3, 4, 90].map((comments) =>
      makeRatedVideo(`video-${comments}`, comments, 2000),
    )

    const group = findBeforeEnd({
      posts: [
        ...measured,
        makeRatedVideo('no-views', 5, 0),
        makeRatedVideo('unknown-views', 5, null),
        makeRatedVideo('unknown-comments', null, 2000),
      ],
      readings: [],
    })

    expect(group).toMatchObject({ commentsPerThousandViews: 1.5, measuredCommentVideos: 5 })
  })

  it('leaves comments per thousand views empty with four measured videos', () => {
    const group = findBeforeEnd({
      posts: [1, 2, 3, 4].map((comments) => makeRatedVideo(`video-${comments}`, comments, 2000)),
      readings: [],
    })

    expect(group).toMatchObject({ commentsPerThousandViews: null, measuredCommentVideos: 4 })
  })

  it('leaves the tool share empty with nineteen comments read', () => {
    const group = findBeforeEnd({
      posts: [makeVideo('video')],
      readings: [makeReadingWithComments('video', 19, 5)],
    })

    expect(group?.toolComments).toEqual({ count: 5, read: 19, share: null })
  })

  it('gives the tool share with twenty comments read on the videos of the group', () => {
    const group = findBeforeEnd({
      posts: [makeVideo('video')],
      readings: [
        makeReadingWithComments('video', 20, 5),
        makeReadingWithComments('another-group', 30, 30),
        makeInstagramCommentReading({ code: 'video', comments: null }),
      ],
    })

    expect(group?.toolComments).toEqual({ count: 5, read: 20, share: 0.25 })
  })
})
