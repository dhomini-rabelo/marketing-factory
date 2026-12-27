import { describe, expect, it } from 'vitest'
import { createID } from '@domain/base'
import { makeInstagramSources } from '@domain/competitor-analysis/application/__tests__/factories/instagram-answer'
import {
  makeInstagramExternalFact,
  makeInstagramExternalPage,
} from '@domain/competitor-analysis/application/__tests__/factories/instagram-external-page'
import { makeInstagramPost } from '@domain/competitor-analysis/application/__tests__/factories/instagram-post'
import { makeInstagramProfile } from '@domain/competitor-analysis/application/__tests__/factories/instagram-profile'
import { CompetitorAnalysisErrorCode } from '@domain/competitor-analysis/application/errors/competitor-analysis-error-code'
import { checkCertainty } from '@domain/competitor-analysis/application/validation/instagram-certainty'
import { InstagramCertaintyLevel } from '@domain/competitor-analysis/enterprise/entities/instagram-answer'
import { InstagramExternalPageKind } from '@domain/competitor-analysis/enterprise/entities/instagram-external-page'

const competitorId = createID('brand')

const makePage = (input: {
  factId: string
  publisher: string | null
  url: string
  kind?: InstagramExternalPageKind
  brandCompetitorId?: string
}) =>
  makeInstagramExternalPage({
    url: input.url,
    publisher: input.publisher,
    kind: input.kind ?? InstagramExternalPageKind.STUDY,
    facts: [
      makeInstagramExternalFact({
        id: input.factId,
        brand: input.brandCompetitorId
          ? { competitorId: input.brandCompetitorId, fields: [] }
          : null,
      }),
    ],
  })

const material = {
  posts: [
    makeInstagramPost({ code: 'A', account: 'brand' }),
    makeInstagramPost({ code: 'B', account: 'brand.br' }),
    makeInstagramPost({ code: 'C', account: 'someone' }),
  ],
  profiles: [
    makeInstagramProfile({ handle: 'brand', competitorId }),
    makeInstagramProfile({ handle: 'brand.br', competitorId }),
  ],
  creators: [],
  pages: [
    makePage({ factId: 'first', publisher: null, url: 'https://www.example.com/a' }),
    makePage({ factId: 'same-domain', publisher: null, url: 'https://example.com/b' }),
    makePage({ factId: 'study', publisher: 'Research', url: 'https://research.com' }),
    makePage({
      factId: 'site',
      publisher: 'Brand',
      url: 'https://brand.com',
      kind: InstagramExternalPageKind.BRAND_SITE,
      brandCompetitorId: 'brand',
    }),
    makePage({
      factId: 'rule',
      publisher: 'Instagram',
      url: 'https://instagram.com/rule',
      kind: InstagramExternalPageKind.OFFICIAL_RULE,
    }),
  ],
  commentReadings: [],
}

const aboveSources = {
  field: 'certainty.level',
  code: CompetitorAnalysisErrorCode.CERTAINTY_ABOVE_SOURCES,
}

const check = (
  sources: Parameters<typeof makeInstagramSources>[0],
  level = InstagramCertaintyLevel.MEDIUM,
) =>
  checkCertainty({
    field: 'certainty.level',
    level,
    sources: makeInstagramSources(sources),
    material,
  })

describe('checkCertainty', () => {
  it('accepts medium and high with two owners', () => {
    expect(check({ posts: ['A', 'C'] })).toBeNull()
    expect(check({ posts: ['A'], facts: ['study'] }, InstagramCertaintyLevel.HIGH)).toBeNull()
  })

  it('accepts only low with one owner', () => {
    expect(check({ posts: ['C'] })).toEqual(aboveSources)
    expect(check({ posts: ['C'] }, InstagramCertaintyLevel.LOW)).toBeNull()
  })

  it('counts two accounts of the same brand and the brand page as one owner', () => {
    expect(check({ posts: ['A', 'B'] })).toEqual(aboveSources)
    expect(check({ posts: ['A'], profiles: ['brand.br'], facts: ['site'] })).toEqual(aboveSources)
  })

  it('counts a page without publisher by the domain of its address', () => {
    expect(check({ facts: ['first', 'same-domain'] })).toEqual(aboveSources)
    expect(check({ facts: ['first', 'study'] })).toBeNull()
  })

  it('allows high when every source is a brand site or an official rule', () => {
    expect(check({ facts: ['site'] }, InstagramCertaintyLevel.HIGH)).toBeNull()
    expect(check({ facts: ['rule'] }, InstagramCertaintyLevel.HIGH)).toBeNull()
    expect(check({ facts: ['study'] }, InstagramCertaintyLevel.HIGH)).toEqual(aboveSources)
  })
})
