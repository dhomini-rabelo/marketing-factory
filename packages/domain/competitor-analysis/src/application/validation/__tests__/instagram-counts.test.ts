import { describe, expect, it } from 'vitest'
import { makeInstagramExternalFact } from '@domain/competitor-analysis/application/__tests__/factories/instagram-external-page'
import { makeInstagramPost } from '@domain/competitor-analysis/application/__tests__/factories/instagram-post'
import { CompetitorAnalysisErrorCode } from '@domain/competitor-analysis/application/errors/competitor-analysis-error-code'
import {
  checkCounts,
  checkPatternCounts,
  checkWrittenCounts,
} from '@domain/competitor-analysis/application/validation/instagram-counts'

const material = {
  posts: ['A', 'B', 'C'].map((code) => makeInstagramPost({ code })),
  profiles: [],
  creators: [],
  pages: [],
  commentReadings: [],
}

const invalidCount = (field: string) => ({
  field,
  code: CompetitorAnalysisErrorCode.INVALID_COUNT,
})

describe('checkCounts', () => {
  it('accepts a group inside the total', () => {
    const issues = checkCounts({
      field: 'counts',
      counts: [{ id: 'teach', group: ['A'], total: ['A', 'B'] }],
      material,
    })

    expect(issues.filter((issue) => issue !== null)).toEqual([])
  })

  it('refuses a group out of the total, repetitions and a repeated id', () => {
    const issues = checkCounts({
      field: 'counts',
      counts: [
        { id: 'teach', group: ['C'], total: ['A', 'B'] },
        { id: 'teach', group: ['A', 'A'], total: ['A', 'B', 'B'] },
      ],
      material,
    })

    expect(issues.filter((issue) => issue !== null)).toEqual(
      ['counts[0].group', 'counts[1].id', 'counts[1].group', 'counts[1].total'].map(invalidCount),
    )
  })

  it('refuses a post that is not in the collection', () => {
    const issues = checkCounts({
      field: 'counts',
      counts: [{ id: 'teach', group: [], total: ['Z'] }],
      material,
    })

    expect(issues.filter((issue) => issue !== null)).toEqual([
      { field: 'counts[0].total[0]', code: CompetitorAnalysisErrorCode.SOURCE_NOT_IN_COLLECTION },
    ])
  })

  it('refuses a pattern that points to a count that was not sent', () => {
    const pattern = { title: 'Teach', detail: null, postCodes: [] }

    const issues = checkPatternCounts({
      field: 'patterns',
      patterns: [
        { ...pattern, countId: 'teach' },
        { ...pattern, countId: null },
        { ...pattern, countId: 'other' },
      ],
      counts: [{ id: 'teach', group: [], total: [] }],
    })

    expect(issues).toEqual([null, null, invalidCount('patterns[2].countId')])
  })
})

describe('checkWrittenCounts', () => {
  const counts = [{ id: 'teach', group: ['A'], total: ['A', 'B'] }]

  it('accepts a written count equal to a sent count, with "de", "dos" or "das"', () => {
    const issues = checkWrittenCounts({
      texts: [
        { field: 'shortAnswer', value: '1 de 2 ensina; 1 dos 2 usa texto; 1 das 2 vende' },
        { field: 'patterns[0].detail', value: null },
      ],
      counts,
      citedFacts: [],
    })

    expect(issues).toEqual([null, null])
  })

  it('refuses a written count that no sent count has', () => {
    const issues = checkWrittenCounts({
      texts: [{ field: 'answers[0].text', value: '1 de 2 ensina e 10 de 22 vendem' }],
      counts,
      citedFacts: [],
    })

    expect(issues).toEqual([
      {
        field: 'answers[0].text',
        code: CompetitorAnalysisErrorCode.COUNT_DOES_NOT_MATCH,
        variables: ['10 de 22'],
      },
    ])
  })

  it.each([
    { figure: '10 de 22 marcas', sample: null },
    { figure: null, sample: '10 das 22 avaliações' },
  ])('accepts a count written in a cited fact', ({ figure, sample }) => {
    const issues = checkWrittenCounts({
      texts: [{ field: 'answers[0].text', value: '10 das 22 marcas cobram' }],
      counts: [],
      citedFacts: [makeInstagramExternalFact({ figure, sample })],
    })

    expect(issues).toEqual([null])
  })

  it('reads thousands separators and does not split a decimal rating', () => {
    const issues = checkWrittenCounts({
      texts: [
        { field: 'thousands', value: '1.000 de 2.000' },
        { field: 'rating', value: 'nota 4,8 de 5' },
      ],
      counts: [],
      citedFacts: [makeInstagramExternalFact({ figure: '4,8 de 5', sample: '1000 de 2000' })],
    })

    expect(issues).toEqual([null, null])
  })
})
