import { describe, expect, it } from 'vitest'
import { CompetitorRole } from '@/api/models/competitor'
import type { SeoRoundCompetitor } from '@/api/models/seo'
import { findColumnMaximums } from '@/pages/seo/utils/column-maximums'
import type { OverviewColumn } from '@/pages/seo/utils/overview-columns'

function buildCompetitor(posts: number | null): SeoRoundCompetitor {
  return {
    name: 'Cally',
    role: CompetitorRole.MAIN,
    collected: true,
    pagesRead: 1,
    profile: { url: 'https://www.cally.com/', numbers: { posts }, texts: {} },
    comparisons: [],
    clusters: [],
  }
}

const columns = [{ id: 'posts', metricKey: 'posts' }] as OverviewColumn[]

describe('findColumnMaximums', () => {
  it('takes the largest measured value of each column', () => {
    expect(findColumnMaximums([buildCompetitor(5), buildCompetitor(10)], columns)).toEqual({ posts: 10 })
  })

  it('ignores competitors with the value not measured', () => {
    expect(findColumnMaximums([buildCompetitor(null), buildCompetitor(5)], columns)).toEqual({ posts: 5 })
  })

  it('gives zero when no competitor measured the column', () => {
    expect(findColumnMaximums([buildCompetitor(null)], columns)).toEqual({ posts: 0 })
  })
})
