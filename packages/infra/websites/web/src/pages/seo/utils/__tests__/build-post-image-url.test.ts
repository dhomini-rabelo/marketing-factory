import { describe, expect, it } from 'vitest'
import { API_URL } from '@/core/config'
import { buildPostImageUrl } from '@/pages/seo/utils/build-post-image-url'

describe('buildPostImageUrl', () => {
  it('points to the GET of the post image with date, title and slot in the query, encoded', () => {
    const url = buildPostImageUrl({ projectId: 'p1', date: '2026-12-03', title: 'SEO & métricas: o guia', slot: 3 })

    expect(url).toBe(
      `${API_URL}/projects/p1/calendar/post-images?date=2026-12-03&title=SEO%20%26%20m%C3%A9tricas%3A%20o%20guia&slot=3`,
    )
  })
})
