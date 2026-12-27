import { describe, expect, it } from 'vitest'
import { makeInstagramAnswer } from '@domain/competitor-analysis/application/__tests__/factories/instagram-answer'
import {
  makeInstagramSession,
  makeInstagramSessionPage,
} from '@domain/competitor-analysis/application/__tests__/factories/instagram-session'
import { checkInstagramCollection } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-collection/check-instagram-collection'
import { InstagramAnswerState } from '@domain/competitor-analysis/enterprise/entities/instagram-answer'
import { INSTAGRAM_QUESTION_IDS } from '@domain/competitor-analysis/enterprise/entities/instagram-question'
import { InstagramPlace } from '@domain/competitor-analysis/enterprise/entities/instagram-session'

const missingAnswers = (questionIds: string[]) => ({
  part: 'respostas',
  reason: `perguntas sem resposta gravada ou que esperam esta etapa: ${questionIds.join(', ')}`,
})
const ALL_ANSWERS_MISSING = missingAnswers(INSTAGRAM_QUESTION_IDS)
const answers = INSTAGRAM_QUESTION_IDS.map((questionId) => makeInstagramAnswer({ questionId }))
const answersWithUnanswered = (step: 1 | 2 | null) => [
  ...answers.slice(1),
  makeInstagramAnswer({
    questionId: '1.1',
    state: InstagramAnswerState.UNANSWERED,
    unanswered: [{ item: 'preço', reason: 'nenhuma página lida', step }],
  }),
]
const bothSteps = [makeInstagramSession(), makeInstagramSession({ step: 2 })]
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
    const { steps, pages } = checkInstagramCollection({
      sessions: [],
      pages: [],
      answers: [],
    })

    expect(steps).toEqual([
      { step: 1, status: 'not-started', sessions: 0, missing: [] },
      { step: 2, status: 'not-started', sessions: 0, missing: [ALL_ANSWERS_MISSING] },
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
      answers: [],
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
      answers: [],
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
      answers: [],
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
      answers: [],
    })

    expect(steps[0]).toMatchObject({ status: testCase.status, missing: MISSING_HASHTAGS })
    expect(pages.grok).toEqual({ used: testCase.total, limit: 120 })
  })

  it.each([
    { total: 0, status: 'half', missing: [ALL_ANSWERS_MISSING] },
    { total: 26, status: 'half', missing: [missingAnswers(['7.3'])] },
    { total: 27, status: 'done', missing: [] },
  ])('with $total saved answers, the second step is $status', (testCase) => {
    const { steps } = checkInstagramCollection({
      sessions: [makeInstagramSession({ step: 2 })],
      pages: [],
      answers: answers.slice(0, testCase.total),
    })

    expect(steps[1]).toEqual({
      step: 2,
      status: testCase.status,
      sessions: 1,
      missing: testCase.missing,
    })
  })

  it('keeps the second step half while an unanswered question waits for it', () => {
    const { status, steps } = checkInstagramCollection({
      sessions: bothSteps,
      pages: [],
      answers: answersWithUnanswered(2),
    })

    expect(steps[1]).toMatchObject({ status: 'half', missing: [missingAnswers(['1.1'])] })
    expect(status).toBe('partial')
  })

  it.each([{ step: 1 as const }, { step: null }])(
    'takes an unanswered question of step $step as work done',
    ({ step }) => {
      const { steps } = checkInstagramCollection({
        sessions: bothSteps,
        pages: [],
        answers: answersWithUnanswered(step),
      })

      expect(steps[1]).toMatchObject({ status: 'done', missing: [] })
    },
  )

  it('keeps the second step half while its delivery declares something missing', () => {
    const { status, steps } = checkInstagramCollection({
      sessions: [makeInstagramSession(), makeInstagramSession({ step: 2, missing: MISSING_HASHTAGS })],
      pages: [],
      answers,
    })

    expect(steps[1]).toMatchObject({ status: 'half', missing: MISSING_HASHTAGS })
    expect(status).toBe('partial')
  })

  it('completes the collection when both steps are done', () => {
    const { status } = checkInstagramCollection({ sessions: bothSteps, pages: [], answers })

    expect(status).toBe('complete')
  })
})
