import { describe, expect, it } from 'vitest'
import {
  makeInstagramSession,
  makeInstagramSessionPage,
} from '@domain/competitor-analysis/application/__tests__/factories/instagram-session'
import { checkInstagramCollection } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-collection/check-instagram-collection'
import { InstagramPlace } from '@domain/competitor-analysis/enterprise/entities/instagram-session'

const UNSAVED_ANSWERS = {
  part: 'respostas',
  reason: 'as respostas ainda não têm onde ser gravadas',
}
const MISSING_HASHTAGS = [{ part: 'hashtags', reason: 'faltam 36' }]

const makePages = (input: { total: number; step?: number; place?: InstagramPlace }) =>
  Array.from({ length: input.total }, (_, index) =>
    makeInstagramSessionPage({
      step: input.step ?? 1,
      number: index + 1,
      place: input.place ?? InstagramPlace.INSTAGRAM,
    }),
  )

describe('checkInstagramCollection', () => {
  it('leaves both steps not started without sessions', () => {
    const { steps, pages } = checkInstagramCollection({ sessions: [], pages: [] })

    expect(steps).toEqual([
      { step: 1, status: 'not-started', sessions: 0, missing: [] },
      { step: 2, status: 'not-started', sessions: 0, missing: [UNSAVED_ANSWERS] },
    ])
    expect(pages).toEqual({
      grok: { used: 0, limit: 120 },
      claudeInstagram: { used: 0, limit: 500 },
      external: { used: 0, limit: 100 },
    })
  })

  it('counts the pages by step and place', () => {
    const { pages } = checkInstagramCollection({
      sessions: [],
      pages: [
        ...makePages({ total: 3 }),
        ...makePages({ total: 2, step: 2 }),
        ...makePages({ total: 4, step: 2, place: InstagramPlace.EXTERNAL }),
      ],
    })

    expect(pages.grok.used).toBe(3)
    expect(pages.claudeInstagram.used).toBe(2)
    expect(pages.external.used).toBe(4)
  })

  it('finishes the first step when the latest delivery has nothing missing', () => {
    const { steps } = checkInstagramCollection({
      sessions: [
        makeInstagramSession({ number: 1, missing: MISSING_HASHTAGS }),
        makeInstagramSession({ number: 2, latestReadAt: new Date('2026-12-27T10:00:00Z') }),
      ],
      pages: [],
    })

    expect(steps[0]).toEqual({ step: 1, status: 'done', sessions: 2, missing: [] })
  })

  it('takes the latest delivery by its reading instead of the session number', () => {
    const { steps } = checkInstagramCollection({
      sessions: [
        makeInstagramSession({
          number: 1,
          latestReadAt: new Date('2026-12-27T10:00:00Z'),
          missing: MISSING_HASHTAGS,
        }),
        makeInstagramSession({ number: 2 }),
      ],
      pages: [],
    })

    expect(steps[0]).toEqual({ step: 1, status: 'half', sessions: 2, missing: MISSING_HASHTAGS })
  })

  it.each([
    { total: 119, status: 'half' },
    { total: 120, status: 'done' },
    { total: 121, status: 'done' },
  ])('with $total pages and something missing, the first step is $status', (testCase) => {
    const { steps, pages } = checkInstagramCollection({
      sessions: [makeInstagramSession({ missing: MISSING_HASHTAGS })],
      pages: makePages({ total: testCase.total }),
    })

    expect(steps[0]).toMatchObject({ status: testCase.status, missing: MISSING_HASHTAGS })
    expect(pages.grok).toEqual({ used: testCase.total, limit: 120 })
  })

  it('never finishes the second step and always says that the answers have no place', () => {
    const { steps } = checkInstagramCollection({
      sessions: [makeInstagramSession({ step: 2 })],
      pages: [],
    })

    expect(steps).toEqual([
      { step: 1, status: 'not-started', sessions: 0, missing: [] },
      { step: 2, status: 'half', sessions: 1, missing: [UNSAVED_ANSWERS] },
    ])
  })

  it('keeps what the second step reported as missing', () => {
    const { steps } = checkInstagramCollection({
      sessions: [makeInstagramSession({ step: 2, missing: MISSING_HASHTAGS })],
      pages: [],
    })

    expect(steps[1].missing).toEqual([...MISSING_HASHTAGS, UNSAVED_ANSWERS])
  })
})
