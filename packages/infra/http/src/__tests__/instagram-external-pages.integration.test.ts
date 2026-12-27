import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import type { ErrorBody } from '@infra/http/middlewares/error-handler'
import { createTestApp, TestApp } from '@infra/http/__tests__/utils/create-test-app'
import {
  InstagramTarget,
  openInstagramTarget,
  readExternalPages,
  resetInstagramData,
  sendExternalPage,
} from '@infra/http/__tests__/utils/instagram-client'

const URL_OF_STUDY = 'https://example.com/study'

const fact = {
  id: 'F-01',
  statement: 'Reels reach more people than photos',
  excerpt: 'Reels had twice the reach of photos',
  excerptKind: 'quote',
  figure: '2x',
  sample: '1,000 accounts',
  publishedAt: '06/2026',
  market: 'abroad',
  isSelfDeclared: false,
  questionIds: ['3.1'],
  brand: null,
  subject: null,
  subjectMentions: null,
}

const secondFact = {
  ...fact,
  id: 'F-02',
  statement: 'Carousels are saved more often',
}

const page = {
  url: URL_OF_STUDY,
  readAt: '2026-12-26T15:00:00-03:00',
  kind: 'study',
  publisher: 'Example Research',
  unavailableReason: null,
  facts: [fact],
}

const savedPage = {
  ...page,
  readAt: '2026-12-26T18:00:00.000Z',
  notMeasured: {},
}

const unopenedPage = {
  url: 'https://example.com/closed',
  readAt: '2026-12-26T15:00:00-03:00',
  kind: 'news',
  publisher: null,
  unavailableReason: 'asks to sign in',
  facts: [],
}

describe('instagram external pages', () => {
  let app: TestApp
  let target: InstagramTarget

  beforeAll(async () => {
    app = await createTestApp()
  })

  afterAll(async () => {
    await app.dispose()
  })

  beforeEach(async () => {
    resetInstagramData(app)
    target = await openInstagramTarget(app)
  })

  function countStoredPages() {
    return app.database.prepare('SELECT COUNT(*) AS pages FROM instagram_external_pages').get()
  }

  function refuse(body: object) {
    return sendExternalPage<ErrorBody>(target, body)
  }

  function readRefusedFields(body: ErrorBody) {
    return body.error.fields?.map((field) => field.field)
  }

  it('lists no page of a collection without external pages', async () => {
    const response = await readExternalPages(target)

    expect(response.status).toBe(200)
    expect(response.body).toEqual({
      collectionId: target.collectionId,
      pages: [],
    })
  })

  it('creates a page with 201 and lists the saved pages in the order they arrived', async () => {
    const created = await sendExternalPage(target, page)
    await sendExternalPage(target, unopenedPage)

    const listed = await readExternalPages(target)

    expect(created.status).toBe(201)
    expect(created.body).toEqual(savedPage)
    expect(listed.status).toBe(200)
    expect(listed.body).toEqual({
      collectionId: target.collectionId,
      pages: [
        savedPage,
        {
          ...unopenedPage,
          readAt: '2026-12-26T18:00:00.000Z',
          notMeasured: {},
        },
      ],
    })
  })

  it('completes with 200 an empty field of a fact and keeps the first reading date', async () => {
    await sendExternalPage(target, {
      ...page,
      facts: [{ ...fact, market: null }],
      notMeasured: { 'facts.F-01.market': 'the page does not say' },
    })

    const response = await sendExternalPage(target, {
      ...page,
      readAt: '2026-12-27T15:00:00-03:00',
    })

    expect(response.status).toBe(200)
    expect(response.body).toEqual(savedPage)
    expect(countStoredPages()).toEqual({ pages: 1 })
  })

  it('completes with 200 the subject of a saved fact', async () => {
    const subject = { subject: 'meeting notes', subjectMentions: 12 }
    await sendExternalPage(target, page)

    const response = await sendExternalPage(target, { ...page, facts: [{ ...fact, ...subject }] })

    expect(response.status).toBe(200)
    expect(response.body).toEqual({ ...savedPage, facts: [{ ...fact, ...subject }] })
  })

  it('answers 400 for a person handle in the subject of a review', async () => {
    const response = await sendExternalPage(target, {
      ...page,
      kind: 'review',
      facts: [{ ...fact, subject: '@maria.silva' }],
    })

    expect(response.status).toBe(400)
    expect(response.body).toMatchObject({
      error: { fields: [{ field: 'facts[0].subject', code: 'PERSON_HANDLE_NOT_ALLOWED' }] },
    })
    expect(countStoredPages()).toEqual({ pages: 0 })
  })

  it('adds with 200 a new fact to a saved page', async () => {
    await sendExternalPage(target, page)

    const response = await sendExternalPage(target, {
      ...page,
      facts: [secondFact],
    })

    expect(response.status).toBe(200)
    expect(response.body).toEqual({ ...savedPage, facts: [fact, secondFact] })
  })

  it('saves a page that did not open with its reason', async () => {
    const response = await sendExternalPage(target, unopenedPage)

    expect(response.status).toBe(201)
    expect(response.body).toEqual({
      ...unopenedPage,
      readAt: '2026-12-26T18:00:00.000Z',
      notMeasured: {},
    })
  })

  it('answers 409 when a page that did not open is sent again with facts', async () => {
    await sendExternalPage(target, unopenedPage)

    const response = await refuse({
      ...page,
      url: unopenedPage.url,
      kind: unopenedPage.kind,
    })

    expect(response.status).toBe(409)
    expect(response.body.error.code).toBe('INSTAGRAM_PART_ALREADY_SAVED')
    expect(readRefusedFields(response.body)).toEqual(['facts'])
  })

  it('answers 409 with the fields that already hold another value', async () => {
    await sendExternalPage(target, page)

    const response = await refuse({
      ...page,
      kind: 'news',
      facts: [{ ...fact, figure: '3x' }],
    })

    expect(response.status).toBe(409)
    expect(readRefusedFields(response.body)).toEqual(['kind', 'facts.F-01.figure'])
  })

  it('answers 400 for a fact id already used by another page', async () => {
    await sendExternalPage(target, page)

    const response = await refuse({
      ...page,
      url: 'https://example.com/other',
    })

    expect(response.status).toBe(400)
    expect(response.body.error.fields).toEqual([
      expect.objectContaining({
        field: 'facts[0].id',
        code: 'DUPLICATED_NAME',
      }),
    ])
    expect(countStoredPages()).toEqual({ pages: 1 })
  })

  it.each(['review', 'conversation'])(
    'answers 400 for an @ handle in the excerpt of a %s',
    async (kind) => {
      const response = await refuse({
        ...page,
        kind,
        facts: [{ ...fact, excerpt: 'as @ana said, it works' }],
      })

      expect(response.status).toBe(400)
      expect(response.body.error.fields).toEqual([
        {
          field: 'facts[0].excerpt',
          code: 'PERSON_HANDLE_NOT_ALLOWED',
          message: 'facts[0].excerpt must not have an e-mail or an @ handle, write it without them',
        },
      ])
      expect(countStoredPages()).toEqual({ pages: 0 })
    },
  )

  it.each([
    ['an author on the page', { author: 'Ana' }, 'author'],
    ['an author on a fact', { facts: [{ ...fact, author: 'Ana' }] }, 'facts[0].author'],
    ['the role of the author', { facts: [{ ...fact, role: 'manager' }] }, 'facts[0].role'],
    ['the company of the author', { facts: [{ ...fact, company: 'Acme' }] }, 'facts[0].company'],
    ['an unknown kind', { kind: 'blog' }, 'kind'],
    [
      'an unknown kind of excerpt',
      { facts: [{ ...fact, excerptKind: 'summary' }] },
      'facts[0].excerptKind',
    ],
    ['an unknown market', { facts: [{ ...fact, market: 'europe' }] }, 'facts[0].market'],
    [
      'an unknown question',
      { facts: [{ ...fact, questionIds: ['9.9'] }] },
      'facts[0].questionIds[0]',
    ],
    ['a figure as number', { facts: [{ ...fact, figure: 2 }] }, 'facts[0].figure'],
    [
      'a self declared mark as text',
      { facts: [{ ...fact, isSelfDeclared: 'no' }] },
      'facts[0].isSelfDeclared',
    ],
    ['a reading date without time', { readAt: '2026-12-26' }, 'readAt'],
    ['no facts', { facts: undefined }, 'facts'],
    [
      'a fact without questions',
      { facts: [{ ...fact, questionIds: undefined }] },
      'facts[0].questionIds',
    ],
    ['no address', { url: undefined }, 'url'],
    ['no publisher', { publisher: null }, 'publisher'],
    ['a fact without excerpt', { facts: [{ ...fact, excerpt: '' }] }, 'facts[0].excerpt'],
    ['an empty market without reason', { facts: [{ ...fact, market: null }] }, 'facts.F-01.market'],
    ['an address that is too long', { url: `https://example.com/${'a'.repeat(1000)}` }, 'url'],
    [
      'a statement that is too long',
      { facts: [{ ...fact, statement: 'a'.repeat(601) }] },
      'facts[0].statement',
    ],
    [
      'too many facts',
      {
        facts: Array.from({ length: 51 }, (_item, position) => ({
          ...fact,
          id: `F-${position}`,
        })),
      },
      'facts',
    ],
  ])('answers 400 for %s and saves nothing', async (_label, overrides, field) => {
    const response = await refuse({ ...page, ...overrides })

    expect(response.status).toBe(400)
    expect(readRefusedFields(response.body)).toContain(field)
    expect(countStoredPages()).toEqual({ pages: 0 })
  })

  it('answers 404 to save and to list in the collection of another project', async () => {
    const other = await openInstagramTarget(app)
    const crossed = { ...target, collectionId: other.collectionId }

    const saved = await sendExternalPage<ErrorBody>(crossed, page)
    const listed = await readExternalPages<ErrorBody>(crossed)

    expect(saved.status).toBe(404)
    expect(saved.body.error.code).toBe('INSTAGRAM_COLLECTION_NOT_FOUND')
    expect(listed.status).toBe(404)
    expect(listed.body.error.code).toBe('INSTAGRAM_COLLECTION_NOT_FOUND')
    expect(countStoredPages()).toEqual({ pages: 0 })
  })
})
