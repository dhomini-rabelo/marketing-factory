import { describe, expect, it } from 'vitest'
import {
  computeStats,
  sortByDate,
  sortByReactions,
  splitTitle,
} from '@/pages/channel/linkedin/utils/calculos'
import { buildCompetitorData, buildPost } from '@/pages/channel/linkedin/utils/__tests__/linkedin-factory'

const authorialPosts = [
  buildPost({ url: 'a', publishedAt: '2026-12-02', format: 'carousel', reactions: 400 }),
  buildPost({ url: 'b', publishedAt: '2026-11-25', format: 'text', reactions: 100 }),
]

describe('linkedin calculations', () => {
  it('keeps pinned posts and third-party reposts out of frequency, average and format count', () => {
    const pinned = buildPost({ url: 'c', isPinned: true, format: 'video', reactions: 9000 })
    const repost = buildPost({ url: 'd', isRepost: true, format: 'poll', reactions: 7000 })
    const stats = computeStats(buildCompetitorData({ posts: [...authorialPosts, pinned, repost] }))

    expect(stats.authorialPosts).toHaveLength(2)
    expect(stats.postsPerWeek).toBeCloseTo(2 / (90 / 7))
    expect(stats.averageReactions).toBe(250)
    expect(stats.formats.map((formatStat) => formatStat.format).sort()).toEqual(['carousel', 'text'])
  })

  it('leaves a null metric out of the average', () => {
    const stats = computeStats(
      buildCompetitorData({
        posts: [buildPost({ url: 'a', reactions: 10 }), buildPost({ url: 'b', reactions: null })],
      }),
    )

    expect(stats.averageReactions).toBe(10)
  })

  it('marks posts per week as a minimum with 50 posts', () => {
    const posts = Array.from({ length: 50 }, (_, position) => buildPost({ url: `post-${position}` }))

    expect(computeStats(buildCompetitorData({ posts })).isPostsPerWeekMinimum).toBe(true)
    expect(computeStats(buildCompetitorData({ posts: authorialPosts })).isPostsPerWeekMinimum).toBe(false)
  })

  it('returns no share of followers without followers', () => {
    const withoutFollowers = computeStats(buildCompetitorData({ followers: null, posts: authorialPosts }))
    const withFollowers = computeStats(buildCompetitorData({ followers: 1000, posts: authorialPosts }))

    expect(withoutFollowers.averageShareOfFollowers).toBeNull()
    expect(withFollowers.averageShareOfFollowers).toBe(25)
  })

  it('sorts posts by reactions and by date, newest and highest first', () => {
    const posts = [authorialPosts[1], authorialPosts[0], buildPost({ url: 'e', reactions: null, publishedAt: '2026-12-04' })]

    expect(sortByReactions(posts).map((post) => post.url)).toEqual(['a', 'b', 'e'])
    expect(sortByDate(posts).map((post) => post.url)).toEqual(['e', 'a', 'b'])
  })

  it('cuts the title at the first sentence and at 90 characters', () => {
    expect(splitTitle('Primeira frase curta. Resto do texto aqui.').title).toBe('Primeira frase curta.')

    const longText = 'x'.repeat(200)
    const { title, rest } = splitTitle(longText)

    expect(title).toBe(`${'x'.repeat(90)}…`)
    expect(rest).toBe(longText)
  })
})
