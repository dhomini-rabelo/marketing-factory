import { describe, expect, it } from 'vitest'
import type { PlannedPost } from '@/pages/seo/utils/post-calendar-types'
import { sortGeneratedPosts } from '@/pages/seo/utils/sort-generated-posts'

function buildPost(date: string, isGenerated: boolean): PlannedPost {
  return {
    date,
    title: `Post de ${date}`,
    mainQuery: 'consulta',
    intent: 'informacional',
    type: 'conteúdo novo',
    reason: 'motivo',
    newsUrl: null,
    isGenerated,
  }
}

describe('sortGeneratedPosts', () => {
  it('keeps only the generated posts, most recent date first', () => {
    const posts = [buildPost('2026-12-03', true), buildPost('2026-12-20', false), buildPost('2026-12-15', true)]

    expect(sortGeneratedPosts(posts).map((post) => post.date)).toEqual(['2026-12-15', '2026-12-03'])
  })

  it('returns an empty list when no post is generated and does not change the received list', () => {
    const posts = [buildPost('2026-12-03', false), buildPost('2026-12-01', false)]

    expect(sortGeneratedPosts(posts)).toEqual([])
    expect(posts.map((post) => post.date)).toEqual(['2026-12-03', '2026-12-01'])
  })
})
