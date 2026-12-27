import { describe, expect, it } from 'vitest'
import { TiktokStatementKind, type TiktokPost } from '@/api/models/tiktok-round-data'
import { makeTiktokPost, makeVideoId } from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import { groupPosts, sortByViews } from '@/pages/channel/tiktok/utils/post-groups'
import type { DatedPost } from '@/pages/channel/tiktok/utils/profile-reading'

const MISSING = { missing: 'sem dado: link colado' }

function makeStatement(text: string) {
  return { kind: TiktokStatementKind.HYPOTHESIS as const, text }
}

function makePost(day: string, theme: string | null, views: string, pinned = false): TiktokPost {
  return makeTiktokPost({
    videoId: makeVideoId(`${day}T12:00:00-03:00`),
    theme: theme === null ? MISSING : makeStatement(theme),
    views,
    pinned,
  })
}

function date(post: TiktokPost): DatedPost {
  return { post, publishedAt: 0, day: 0 }
}

describe('groupPosts', () => {
  it('counts each theme with its median and most viewed example, old pinned posts included', () => {
    const oldPinned = makePost('2023-01-01', 'Vendas', '9000', true)
    const posts = [
      makePost('2026-12-03', 'Vendas', '100'),
      makePost('2026-12-02', 'vendas ', '300'),
      oldPinned,
    ]

    const { groups, unclassifiedTotal } = groupPosts(posts, 'theme')

    expect(unclassifiedTotal).toBe(0)
    expect(groups).toEqual([{ label: 'Vendas', posts, median: 300, example: oldPinned }])
  })

  it('leaves the posts without the field out of the groups and counts them', () => {
    const posts = [makePost('2026-12-03', null, '100'), makePost('2026-12-02', 'Vendas', '300')]

    const { groups, unclassifiedTotal } = groupPosts(posts, 'theme')

    expect(unclassifiedTotal).toBe(1)
    expect(groups.map((group) => group.posts.length)).toEqual([1])
  })

  it('orders by count and breaks a tie by the higher median', () => {
    const posts = [
      makePost('2026-12-07', 'Sem número', 'muitas'),
      makePost('2026-12-06', 'Baixa', '10'),
      makePost('2026-12-05', 'Alta', '900'),
      makePost('2026-12-04', 'Maior contagem', '1'),
      makePost('2026-12-03', 'Maior contagem', '1'),
    ]

    const { groups } = groupPosts(posts, 'theme')

    expect(groups.map((group) => group.label)).toEqual([
      'Maior contagem',
      'Alta',
      'Baixa',
      'Sem número',
    ])
  })

  it('takes the newest post as the example of a group without views', () => {
    const newest = makePost('2026-12-05', 'Vendas', 'muitas')
    const posts = [makePost('2026-12-01', 'Vendas', 'muitas'), newest]

    const [group] = groupPosts(posts, 'theme').groups

    expect(group.median).toBeNull()
    expect(group.example).toBe(newest)
  })

  it('groups by format when asked to', () => {
    const posts = [makeTiktokPost({ format: makeStatement('Tutorial') })]

    expect(groupPosts(posts, 'format').groups.map((group) => group.label)).toEqual(['Tutorial'])
  })
})

describe('sortByViews', () => {
  it('goes from the most viewed to the least and drops the unreadable ones', () => {
    const posts = [
      makePost('2026-12-03', 'Vendas', '900'),
      makePost('2026-12-02', 'Vendas', 'muitas'),
      makePost('2026-12-01', 'Vendas', '1,2 mil'),
    ].map(date)

    expect(sortByViews(posts).map((dated) => dated.post.views)).toEqual(['1,2 mil', '900'])
  })
})
