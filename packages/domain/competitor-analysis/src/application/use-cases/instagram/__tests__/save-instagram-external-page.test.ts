import { beforeEach, describe, expect, it } from 'vitest'
import { createID } from '@domain/base'
import { makeInstagramCollection } from '@domain/competitor-analysis/application/__tests__/factories/instagram-collection'
import { makeCompetitor } from '@domain/competitor-analysis/application/__tests__/factories/competitor'
import { makeProject } from '@domain/competitor-analysis/application/__tests__/factories/project'
import { InMemoryCompetitorRepository } from '@domain/competitor-analysis/application/__tests__/repositories/competitor'
import { InMemoryInstagramCollectionRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-collection'
import { InMemoryInstagramExternalPageRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-external-page'
import { InMemoryProjectRepository } from '@domain/competitor-analysis/application/__tests__/repositories/project'
import { CompetitorAnalysisErrorCode } from '@domain/competitor-analysis/application/errors/competitor-analysis-error-code'
import { InstagramPartAlreadySavedError } from '@domain/competitor-analysis/application/errors/instagram-part-already-saved-error'
import type {
  InstagramExternalFactDelivery,
  InstagramExternalPageDelivery,
} from '@domain/competitor-analysis/application/use-cases/instagram/save-instagram-external-page/instagram-external-page-delivery'
import { SaveInstagramExternalPageUseCase } from '@domain/competitor-analysis/application/use-cases/instagram/save-instagram-external-page/save-instagram-external-page'
import { InstagramCollection } from '@domain/competitor-analysis/enterprise/entities/instagram-collection'
import {
  InstagramExternalExcerptKind,
  InstagramExternalMarket,
  InstagramExternalPageKind,
  InstagramSheetField,
} from '@domain/competitor-analysis/enterprise/entities/instagram-external-page'
import { FieldErrorCode, FieldsValidationError, Project } from '@domain/projects'

const FIRST_READ = '2026-12-26T15:00:00-03:00'
const LATER_READ = '2026-12-26T18:00:00-03:00'
const PAGE_URL = 'https://example.com/study'
const OTHER_PAGE_URL = 'https://example.com/other'

const fact = (
  overrides: Partial<InstagramExternalFactDelivery> = {},
): InstagramExternalFactDelivery => ({
  id: 'reach',
  statement: 'Short videos reach more people',
  excerpt: 'Reels reached twice as many accounts',
  excerptKind: InstagramExternalExcerptKind.QUOTE,
  figure: '2x',
  sample: '1,000 accounts',
  publishedAt: '06/2026',
  market: InstagramExternalMarket.ABROAD,
  isSelfDeclared: false,
  questionIds: ['4.2'],
  ...overrides,
})

const delivery = (
  overrides: Partial<InstagramExternalPageDelivery> = {},
): InstagramExternalPageDelivery => ({
  url: PAGE_URL,
  readAt: FIRST_READ,
  kind: InstagramExternalPageKind.STUDY,
  publisher: 'Example Research',
  facts: [fact()],
  ...overrides,
})

const unavailable = (overrides: Partial<InstagramExternalPageDelivery> = {}) =>
  delivery({ publisher: null, unavailableReason: 'paywall', facts: [], ...overrides })

describe('SaveInstagramExternalPageUseCase', () => {
  let projectRepository: InMemoryProjectRepository
  let collectionRepository: InMemoryInstagramCollectionRepository
  let pageRepository: InMemoryInstagramExternalPageRepository
  let competitorRepository: InMemoryCompetitorRepository
  let project: Project
  let collection: InstagramCollection
  let sut: SaveInstagramExternalPageUseCase

  const save = (
    pageDelivery: InstagramExternalPageDelivery,
    target: { projectId?: string; collectionId?: string } = {},
  ) =>
    sut.execute({
      projectId: target.projectId ?? project.id.toValue(),
      collectionId: target.collectionId ?? collection.id.toValue(),
      delivery: pageDelivery,
    })

  const refusal = (pageDelivery: InstagramExternalPageDelivery) =>
    save(pageDelivery).catch((caught: unknown) => caught)

  const refusedIssues = async (pageDelivery: InstagramExternalPageDelivery) => {
    const stored = [...pageRepository.pages]
    const error = await refusal(pageDelivery)

    if (!(error instanceof FieldsValidationError)) {
      throw new Error('The page was not refused by its fields')
    }

    expect(pageRepository.pages).toEqual(stored)

    return error.fields.map(({ field, code }) => ({ field, code }))
  }

  const conflictingFields = async (pageDelivery: InstagramExternalPageDelivery) => {
    const stored = [...pageRepository.pages]
    const error = await refusal(pageDelivery)

    if (!(error instanceof InstagramPartAlreadySavedError)) {
      throw new Error('The page was not refused by a conflict')
    }

    expect(pageRepository.pages).toEqual(stored)

    return error.fields
  }

  beforeEach(() => {
    projectRepository = new InMemoryProjectRepository()
    collectionRepository = new InMemoryInstagramCollectionRepository()
    pageRepository = new InMemoryInstagramExternalPageRepository()
    competitorRepository = new InMemoryCompetitorRepository()
    project = makeProject()
    projectRepository.items.push(project)
    collection = makeInstagramCollection({ projectId: project.id })
    collectionRepository.collections = [collection]
    sut = new SaveInstagramExternalPageUseCase({
      project: projectRepository,
      instagramCollection: collectionRepository,
      instagramExternalPage: pageRepository,
      competitor: competitorRepository,
    })
  })

  it('saves a new page with its facts', async () => {
    const { page, wasCreated } = await save(delivery())

    expect(wasCreated).toBe(true)
    expect(page).toEqual({
      collectionId: collection.id,
      url: PAGE_URL,
      readAt: new Date(FIRST_READ),
      kind: InstagramExternalPageKind.STUDY,
      publisher: 'Example Research',
      unavailableReason: null,
      facts: [fact({ brand: null, subject: null, subjectMentions: null })],
      notMeasured: {},
    })
    expect(pageRepository.pages).toEqual([page])
  })

  it('normalizes the subject of a fact and keeps how often it was mentioned', async () => {
    const { page } = await save(
      delivery({ facts: [fact({ subject: '  Meeting   Notes ', subjectMentions: 12 })] }),
    )

    expect(page.facts[0]).toMatchObject({ subject: 'meeting notes', subjectMentions: 12 })
  })

  it('takes a blank subject as no subject without asking why', async () => {
    const { page } = await save(delivery({ facts: [fact({ subject: '   ' })] }))

    expect(page.facts[0].subject).toBeNull()
    expect(page.notMeasured).toEqual({})
  })

  it('refuses how often a subject was mentioned without the subject', async () => {
    const pageDelivery = delivery({ facts: [fact({ subject: '  ', subjectMentions: 12 })] })

    expect(await refusedIssues(pageDelivery)).toEqual([
      { field: 'facts[0].subject', code: FieldErrorCode.REQUIRED },
    ])
  })

  it.each(['subject', 'subjectMentions'])('refuses a reason for an empty %s', async (field) => {
    const pageDelivery = delivery({ notMeasured: { [`facts.reach.${field}`]: 'not said' } })

    expect(await refusedIssues(pageDelivery)).toEqual([
      expect.objectContaining({ field: `notMeasured.facts.reach.${field}` }),
    ])
  })

  it('accepts a fact without a figure and without a reason for it', async () => {
    const { page } = await save(delivery({ facts: [fact({ figure: null })] }))

    expect(page.facts[0].figure).toBeNull()
  })

  it('keeps the reason given for an empty figure', async () => {
    const notMeasured = { 'facts.reach.figure': 'no number' }

    const { page } = await save(delivery({ facts: [fact({ figure: null })], notMeasured }))

    expect(page.notMeasured).toEqual(notMeasured)
  })

  it('accepts empty publication date and sample with their reasons', async () => {
    const notMeasured = {
      'facts.reach.publishedAt': 'the page has no date',
      'facts.reach.sample': 'the page does not say',
    }

    const { page } = await save(
      delivery({ facts: [fact({ publishedAt: null, sample: null })], notMeasured }),
    )

    expect(page.notMeasured).toEqual(notMeasured)
  })

  it.each(['sample', 'publishedAt', 'market', 'isSelfDeclared'] as const)(
    'refuses an empty %s without a reason',
    async (field) => {
      expect(await refusedIssues(delivery({ facts: [fact({ [field]: null })] }))).toEqual([
        {
          field: `facts.reach.${field}`,
          code: CompetitorAnalysisErrorCode.NOT_MEASURED_WITHOUT_REASON,
        },
      ])
    },
  )

  it.each(['', '  '])('refuses a sample and a publication date of "%s" without a reason', async (blank) => {
    const pageDelivery = delivery({ facts: [fact({ sample: blank, publishedAt: blank })] })

    expect(await refusedIssues(pageDelivery)).toEqual([
      {
        field: 'facts.reach.sample',
        code: CompetitorAnalysisErrorCode.NOT_MEASURED_WITHOUT_REASON,
      },
      {
        field: 'facts.reach.publishedAt',
        code: CompetitorAnalysisErrorCode.NOT_MEASURED_WITHOUT_REASON,
      },
    ])
  })

  it.each(['', '  '])('keeps a figure of "%s" as not informed', async (blank) => {
    const notMeasured = { 'facts.reach.figure': 'no number' }

    const { page } = await save(delivery({ facts: [fact({ figure: blank })], notMeasured }))

    expect(page.facts[0]?.figure).toBeNull()
    expect(page.notMeasured).toEqual(notMeasured)
  })

  it('refuses a reason for a filled field', async () => {
    expect(
      await refusedIssues(delivery({ notMeasured: { 'facts.reach.market': 'not said' } })),
    ).toEqual([
      {
        field: 'facts.reach.market',
        code: CompetitorAnalysisErrorCode.REASON_FOR_MEASURED_FIELD,
      },
    ])
  })

  it('refuses a reason for a field that does not exist', async () => {
    expect(
      await refusedIssues(delivery({ notMeasured: { 'facts.other.market': 'not said' } })),
    ).toEqual([
      { field: 'notMeasured.facts.other.market', code: FieldErrorCode.INVALID_OPTION },
    ])
  })

  it.each([
    ['url', delivery({ url: ' ' }), FieldErrorCode.REQUIRED],
    ['url', delivery({ url: 'ftp://example.com' }), CompetitorAnalysisErrorCode.INVALID_URL],
    ['readAt', delivery({ readAt: '' }), FieldErrorCode.REQUIRED],
    ['publisher', delivery({ publisher: null }), FieldErrorCode.REQUIRED],
    ['facts[0].id', delivery({ facts: [fact({ id: ' ' })] }), FieldErrorCode.REQUIRED],
    ['facts[0].statement', delivery({ facts: [fact({ statement: '' })] }), FieldErrorCode.REQUIRED],
    ['facts[0].excerpt', delivery({ facts: [fact({ excerpt: '' })] }), FieldErrorCode.REQUIRED],
  ])('refuses a bad %s', async (field, pageDelivery, code) => {
    expect(await refusedIssues(pageDelivery)).toContainEqual({ field, code })
  })

  it.each([InstagramExternalPageKind.REVIEW, InstagramExternalPageKind.CONVERSATION])(
    'refuses a person handle in an excerpt of a %s page',
    async (kind) => {
      const pageDelivery = delivery({ kind, facts: [fact({ excerpt: 'as @maria said' })] })

      expect(await refusedIssues(pageDelivery)).toEqual([
        {
          field: 'facts[0].excerpt',
          code: CompetitorAnalysisErrorCode.PERSON_HANDLE_NOT_ALLOWED,
        },
      ])
    },
  )

  it('accepts a handle in an excerpt of another kind of page', async () => {
    const { wasCreated } = await save(delivery({ facts: [fact({ excerpt: 'follow @fathom' })] }))

    expect(wasCreated).toBe(true)
  })

  describe.each([InstagramExternalPageKind.REVIEW, InstagramExternalPageKind.CONVERSATION])(
    'on a %s page',
    (kind) => {
      it('refuses a person handle in the publisher', async () => {
        expect(await refusedIssues(delivery({ kind, publisher: '@maria.silva' }))).toEqual([
          { field: 'publisher', code: CompetitorAnalysisErrorCode.PERSON_HANDLE_NOT_ALLOWED },
        ])
      })

      it.each(['statement', 'figure', 'sample', 'subject'] as const)(
        'refuses a person handle in the %s of a fact',
        async (name) => {
          const pageDelivery = delivery({ kind, facts: [fact({ [name]: '@maria.silva' })] })

          expect(await refusedIssues(pageDelivery)).toEqual([
            {
              field: `facts[0].${name}`,
              code: CompetitorAnalysisErrorCode.PERSON_HANDLE_NOT_ALLOWED,
            },
          ])
        },
      )
    },
  )

  it('accepts a handle in the other fields of another kind of page', async () => {
    const handle = '@fathom'
    const pageDelivery = delivery({
      publisher: handle,
      facts: [fact({ statement: handle, figure: handle, sample: handle })],
    })

    const { wasCreated } = await save(pageDelivery)

    expect(wasCreated).toBe(true)
  })

  it('refuses a person handle in the reason of an empty field', async () => {
    const pageDelivery = delivery({
      facts: [fact({ sample: null })],
      notMeasured: { 'facts.reach.sample': '@maria hid it' },
    })

    expect(await refusedIssues(pageDelivery)).toEqual([
      {
        field: 'notMeasured.facts.reach.sample',
        code: CompetitorAnalysisErrorCode.PERSON_HANDLE_NOT_ALLOWED,
      },
    ])
  })

  it('refuses a person handle in the reason of a page that did not open', async () => {
    const pageDelivery = unavailable({ unavailableReason: '@maria removed it' })

    expect(await refusedIssues(pageDelivery)).toEqual([
      { field: 'unavailableReason', code: CompetitorAnalysisErrorCode.PERSON_HANDLE_NOT_ALLOWED },
    ])
  })

  it('does not keep a field that names the author', async () => {
    const authored = { ...fact(), author: 'Maria' }

    const { page } = await save(delivery({ facts: [authored] }))

    expect(page.facts[0]).not.toHaveProperty('author')
  })

  it('refuses a question that does not exist', async () => {
    expect(await refusedIssues(delivery({ facts: [fact({ questionIds: ['3.3'] })] }))).toEqual([
      { field: 'facts[0].questionIds[0]', code: FieldErrorCode.INVALID_OPTION },
    ])
  })

  it('refuses the same fact id twice in one delivery', async () => {
    expect(await refusedIssues(delivery({ facts: [fact(), fact()] }))).toEqual([
      { field: 'facts[1].id', code: CompetitorAnalysisErrorCode.DUPLICATED_NAME },
    ])
  })

  it('refuses a fact id already used by another page of the collection', async () => {
    await save(delivery())

    expect(await refusedIssues(delivery({ url: OTHER_PAGE_URL }))).toEqual([
      { field: 'facts[0].id', code: CompetitorAnalysisErrorCode.DUPLICATED_NAME },
    ])
  })

  it('saves a page that did not open', async () => {
    const { page } = await save(unavailable())

    expect(page).toMatchObject({ publisher: null, unavailableReason: 'paywall', facts: [] })
  })

  it('changes nothing when a page that did not open arrives again', async () => {
    const first = await save(unavailable())

    const second = await save(unavailable({ readAt: LATER_READ }))

    expect(second).toEqual({ page: first.page, wasCreated: false })
  })

  it('refuses facts on a page that did not open', async () => {
    expect(await refusedIssues(unavailable({ facts: [fact()] }))).toContainEqual({
      field: 'facts',
      code: CompetitorAnalysisErrorCode.TOO_MANY_ITEMS,
    })
  })

  it('refuses to reopen a page that did not open', async () => {
    await save(unavailable())

    expect(await conflictingFields(delivery())).toEqual(['facts'])
  })

  it('refuses to mark an opened page as not opened', async () => {
    await save(delivery())

    expect(await conflictingFields(unavailable())).toEqual(['unavailableReason'])
  })

  it('changes nothing when the same page arrives again and keeps the first reading', async () => {
    const first = await save(delivery())

    const second = await save(delivery({ readAt: LATER_READ }))

    expect(second.wasCreated).toBe(false)
    expect(second.page).toEqual(first.page)
    expect(pageRepository.pages).toEqual([first.page])
  })

  it('adds a new fact to a saved page', async () => {
    await save(delivery())

    const { page } = await save(delivery({ facts: [fact({ id: 'price' })] }))

    expect(page.facts.map(({ id }) => id)).toEqual(['reach', 'price'])
  })

  it('completes empty fields and drops their reasons', async () => {
    await save(
      delivery({
        facts: [fact({ market: null })],
        notMeasured: { 'facts.reach.market': 'not said' },
      }),
    )

    const { page } = await save(delivery({ facts: [fact({ questionIds: ['5.3'] })] }))

    expect(page.facts[0]).toMatchObject({
      market: InstagramExternalMarket.ABROAD,
      questionIds: ['4.2', '5.3'],
    })
    expect(page.notMeasured).toEqual({})
  })

  it('completes a saved fact with its subject and keeps it when it does not arrive', async () => {
    await save(delivery())
    await save(delivery({ facts: [fact({ subject: 'Meeting notes', subjectMentions: 12 })] }))

    const { page } = await save(delivery())

    expect(page.facts[0]).toMatchObject({ subject: 'meeting notes', subjectMentions: 12 })
  })

  it('refuses another subject for a saved fact', async () => {
    await save(delivery({ facts: [fact({ subject: 'meeting notes', subjectMentions: 12 })] }))

    expect(
      await conflictingFields(
        delivery({ facts: [fact({ subject: 'follow up', subjectMentions: 3 })] }),
      ),
    ).toEqual(['facts.reach.subject', 'facts.reach.subjectMentions'])
  })

  it('never erases a saved value with an empty one', async () => {
    await save(delivery())

    const { page } = await save(
      delivery({ publisher: null, facts: [fact({ market: null, questionIds: [] })] }),
    )

    expect(page).toMatchObject({ publisher: 'Example Research', facts: [fact()] })
  })

  it('refuses a different value for saved fields', async () => {
    await save(delivery())

    expect(
      await conflictingFields(
        delivery({
          kind: InstagramExternalPageKind.NEWS,
          publisher: 'Another',
          facts: [fact({ excerpt: 'Something else' })],
        }),
      ),
    ).toEqual(['kind', 'publisher', 'facts.reach.excerpt'])
  })

  it('refuses the collection of another project', async () => {
    const otherProject = makeProject()

    projectRepository.items.push(otherProject)

    await expect(
      save(delivery(), { projectId: otherProject.id.toValue() }),
    ).rejects.toMatchObject({ response: { code: 'INSTAGRAM_COLLECTION_NOT_FOUND' } })
    expect(pageRepository.pages).toEqual([])
  })

  it('refuses an unknown project', async () => {
    await expect(save(delivery(), { projectId: createID().toValue() })).rejects.toMatchObject({
      response: { code: 'PROJECT_NOT_FOUND' },
    })
    expect(pageRepository.pages).toEqual([])
  })

  describe('brand of a fact', () => {
    const brand = (competitorId: string, fields = [InstagramSheetField.PRICE]) => ({
      competitorId,
      fields,
    })
    const addCompetitor = (name: string, projectId = project.id) => {
      const competitor = makeCompetitor({ name, projectId })

      competitorRepository.items.push(competitor)

      return competitor.id.toValue()
    }
    const storedBrand = () => pageRepository.pages[0]?.facts[0]?.brand

    it('keeps the brand of a fact with each sheet field once', async () => {
      const competitorId = addCompetitor('Fathom')
      const fields = [InstagramSheetField.PRICE, InstagramSheetField.PRICE]

      await save(delivery({ facts: [fact({ brand: brand(competitorId, fields) })] }))

      expect(storedBrand()).toEqual(brand(competitorId))
    })

    it('completes a fact saved without a brand', async () => {
      const competitorId = addCompetitor('Fathom')
      await save(delivery())

      const { wasCreated } = await save(
        delivery({ facts: [fact({ brand: brand(competitorId) })] }),
      )

      expect(wasCreated).toBe(false)
      expect(storedBrand()).toEqual(brand(competitorId))
    })

    it('keeps the saved brand when it arrives again or does not arrive', async () => {
      const competitorId = addCompetitor('Fathom')
      const branded = delivery({ facts: [fact({ brand: brand(competitorId) })] })
      await save(branded)

      await save(branded)
      await save(delivery({ facts: [fact({ brand: null })] }))

      expect(storedBrand()).toEqual(brand(competitorId))
    })

    it('adds the new sheet fields of the same brand', async () => {
      const competitorId = addCompetitor('Fathom')
      await save(delivery({ facts: [fact({ brand: brand(competitorId) })] }))

      await save(
        delivery({
          facts: [fact({ brand: brand(competitorId, [InstagramSheetField.FREE_PLAN]) })],
        }),
      )

      expect(storedBrand()?.fields).toEqual([
        InstagramSheetField.PRICE,
        InstagramSheetField.FREE_PLAN,
      ])
    })

    it('refuses another brand for a saved fact', async () => {
      const first = addCompetitor('Fathom')
      const second = addCompetitor('Otter')
      await save(delivery({ facts: [fact({ brand: brand(first) })] }))

      const fields = await conflictingFields(delivery({ facts: [fact({ brand: brand(second) })] }))

      expect(fields).toEqual(['facts.reach.brand'])
      expect(storedBrand()?.competitorId).toBe(first)
    })

    it('refuses the brand of another project', async () => {
      const competitorId = addCompetitor('Fathom', createID())

      const issues = await refusedIssues(
        delivery({ facts: [fact({ brand: brand(competitorId) })] }),
      )

      expect(issues).toEqual([
        { field: 'facts[0].brand.competitorId', code: FieldErrorCode.INVALID_OPTION },
      ])
    })
  })
})
