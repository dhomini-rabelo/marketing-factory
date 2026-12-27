import { describe, expect, it } from 'vitest'

import { TiktokAccountConfirmation, type TiktokPost } from '@/api/models/tiktok-round-data'
import {
  makeTiktokPages,
  makeTiktokPost,
  makeTiktokProfile,
  makeTiktokSavedPage,
  makeVideoId,
} from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import { findPageReadAt, readProfile } from '@/pages/channel/tiktok/utils/profile-reading'

function makeProfilePost(date: string, overrides: Partial<TiktokPost> = {}): TiktokPost {
  return makeTiktokPost({ videoId: makeVideoId(date), seenIn: [1], ...overrides })
}

function listIds(posts: { post: TiktokPost }[]): string[] {
  return posts.map((dated) => dated.post.videoId)
}

const NEWER = makeProfilePost('2026-12-10T12:00:00-03:00')
const OLDER = makeProfilePost('2026-10-10T12:00:00-03:00')

describe('page reading time', () => {
  it('takes the latest instant of the item even when the offsets differ', () => {
    const pages = [
      makeTiktokSavedPage({ readAt: '2026-12-24T12:00:00Z' }),
      makeTiktokSavedPage({ readAt: '2026-12-24T10:00:00-03:00' }),
      makeTiktokSavedPage({ item: 7, readAt: '2026-12-28T10:00:00-03:00' }),
    ]

    expect(findPageReadAt(pages, 1)).toBe('2026-12-24T10:00:00-03:00')
  })

  it('has no time for an item without a saved page', () => {
    expect(findPageReadAt([makeTiktokSavedPage()], 7)).toBeNull()
  })
})

describe('profile reading', () => {
  it('orders the posts of the account from the newest and keeps the video number', () => {
    const post = makeTiktokPost({ videoId: '7720299344687205655', seenIn: [1] })
    const study = makeTiktokPages({ posts: [OLDER, post] })

    const reading = readProfile(study, makeTiktokProfile())

    expect(reading?.readAt).toBe('2026-12-24T00:10:00-03:00')
    expect(reading?.readDay).toBe(20811)
    expect(reading?.posts[0]).toEqual({ post, publishedAt: 1797522265, day: 20804 })
    expect(listIds(reading?.posts ?? [])).toEqual(['7720299344687205655', OLDER.videoId])
  })

  it('leaves out other accounts and posts seen only in a search', () => {
    const searchOnly = makeProfilePost('2025-01-01T12:00:00-03:00', { seenIn: [7] })
    const otherAccount = makeProfilePost('2026-12-11T12:00:00-03:00', { account: 'otter.ai' })
    const study = makeTiktokPages({ posts: [NEWER, searchOnly, otherAccount] })

    const reading = readProfile(study, makeTiktokProfile())

    expect(listIds(reading?.posts ?? [])).toEqual([NEWER.videoId])
  })

  it.each([
    ['tldv.io', 'TLDV.io'],
    ['TLDV.io', 'tldv.io'],
  ])('reads the profile %s with a post saved as %s', (profileAccount, postAccount) => {
    const post = makeProfilePost('2026-12-10T12:00:00-03:00', { account: postAccount })
    const study = makeTiktokPages({ posts: [post] })

    const reading = readProfile(study, makeTiktokProfile({ account: profileAccount }))

    expect(listIds(reading?.posts ?? [])).toEqual([post.videoId])
  })

  it('does not read an account that was not found', () => {
    const profile = makeTiktokProfile({ confirmation: TiktokAccountConfirmation.NOT_FOUND })

    expect(readProfile(makeTiktokPages({ posts: [NEWER] }), profile)).toBeNull()
  })

  it('does not read a profile whose item has no saved page', () => {
    const study = makeTiktokPages({ pages: [], posts: [NEWER] })

    expect(readProfile(study, makeTiktokProfile())).toBeNull()
  })

  it.each([
    [undefined, false, false],
    [3, false, false],
    [2, true, false],
    [1, true, false],
  ])('tells with %s videos on the profile whether all were read', (videoTotal, isWhole, isEmpty) => {
    const study = makeTiktokPages({ posts: [NEWER, OLDER] })

    const reading = readProfile(study, makeTiktokProfile({ videoTotal }))

    expect(reading?.isWholeProfileRead).toBe(isWhole)
    expect(reading?.hasNoVideos).toBe(isEmpty)
  })

  it('knows that an account with zero videos has none', () => {
    const study = makeTiktokPages({ posts: [] })

    const reading = readProfile(study, makeTiktokProfile({ videoTotal: 0 }))

    expect(reading?.hasNoVideos).toBe(true)
    expect(reading?.isWholeProfileRead).toBe(true)
  })

  it('stops counting a pinned post older than every unpinned one', () => {
    const oldPinned = makeProfilePost('2024-05-01T12:00:00-03:00', { pinned: true })
    const study = makeTiktokPages({ posts: [oldPinned, NEWER, OLDER] })

    const reading = readProfile(study, makeTiktokProfile())

    expect(listIds(reading?.countedPosts ?? [])).toEqual([NEWER.videoId, OLDER.videoId])
    expect(listIds(reading?.posts ?? [])).toEqual([
      NEWER.videoId,
      OLDER.videoId,
      oldPinned.videoId,
    ])
  })

  it('counts a pinned post published between unpinned ones', () => {
    const recentPinned = makeProfilePost('2026-11-10T12:00:00-03:00', { pinned: true })
    const study = makeTiktokPages({ posts: [recentPinned, NEWER, OLDER] })

    const reading = readProfile(study, makeTiktokProfile())

    expect(listIds(reading?.countedPosts ?? [])).toEqual([
      NEWER.videoId,
      recentPinned.videoId,
      OLDER.videoId,
    ])
  })

  it('counts every post when all of them are pinned', () => {
    const posts = [
      makeProfilePost('2026-12-10T12:00:00-03:00', { pinned: true }),
      makeProfilePost('2024-05-01T12:00:00-03:00', { pinned: true }),
    ]

    const reading = readProfile(makeTiktokPages({ posts }), makeTiktokProfile())

    expect(reading?.countedPosts).toHaveLength(2)
  })
})
