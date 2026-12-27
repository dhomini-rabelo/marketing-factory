import { beforeEach, describe, expect, it } from 'vitest'
import { createID } from '@domain/base'
import { makeInstagramCollection } from '@domain/competitor-analysis/application/__tests__/factories/instagram-collection'
import { makeInstagramProfile } from '@domain/competitor-analysis/application/__tests__/factories/instagram-profile'
import { makeProject } from '@domain/competitor-analysis/application/__tests__/factories/project'
import { InMemoryInstagramCollectionRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-collection'
import { InMemoryInstagramCreatorRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-creator'
import { InMemoryInstagramSessionRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-session'
import { InMemoryProjectRepository } from '@domain/competitor-analysis/application/__tests__/repositories/project'
import { CompetitorAnalysisErrorCode } from '@domain/competitor-analysis/application/errors/competitor-analysis-error-code'
import { InstagramPartAlreadySavedError } from '@domain/competitor-analysis/application/errors/instagram-part-already-saved-error'
import type { InstagramCreatorDelivery } from '@domain/competitor-analysis/application/use-cases/instagram/save-instagram-creator/instagram-creator-delivery'
import { SaveInstagramCreatorUseCase } from '@domain/competitor-analysis/application/use-cases/instagram/save-instagram-creator/save-instagram-creator'
import { InstagramCollection } from '@domain/competitor-analysis/enterprise/entities/instagram-collection'
import {
  InstagramCreatorArea,
  InstagramCreatorConnectionKind,
  InstagramCreatorFoundThroughKind,
} from '@domain/competitor-analysis/enterprise/entities/instagram-creator'
import { InstagramAccountType } from '@domain/competitor-analysis/enterprise/entities/instagram-post'
import { InstagramLanguage } from '@domain/competitor-analysis/enterprise/entities/instagram-profile'
import { FieldErrorCode, FieldsValidationError, Project } from '@domain/projects'

const FIRST_READ = '2026-12-26T15:00:00-03:00'
const LATER_READ = '2026-12-26T18:00:00-03:00'
const EARLIER_READ = '2026-12-26T12:00:00-03:00'
const HANDLE = 'mpaige13'
const VIDEO_URL = 'https://www.instagram.com/p/DgFw8w-xrJD/'
const OTHER_VIDEO_URL = 'https://www.instagram.com/p/AbCdEf-1234/'
const MEASURED_FIELDS = [
  'accountType',
  'area',
  'areaDetail',
  'audience',
  'profileUnavailable',
  'followers',
  'connections',
  'hasPartnershipNotice',
]
const ALL_REASONS = Object.fromEntries(MEASURED_FIELDS.map((field) => [field, 'not read']))

type Followers = NonNullable<InstagramCreatorDelivery['followers']>
type Connection = NonNullable<InstagramCreatorDelivery['connections']>[number]
type FoundThrough = InstagramCreatorDelivery['foundThrough'][number]

const followers = (overrides: Partial<Followers> = {}): Followers => ({
  value: 56700,
  asPublished: '56,7 mil',
  readAt: FIRST_READ,
  sourceUrl: 'https://example.com/creators',
  dateOnSource: null,
  isInstagramOnly: true,
  ...overrides,
})

const connection = (overrides: Partial<Connection> = {}): Connection => ({
  kind: InstagramCreatorConnectionKind.TAG,
  brand: 'Fathom',
  url: VIDEO_URL,
  readAt: FIRST_READ,
  ...overrides,
})

const foundThrough = (overrides: Partial<FoundThrough> = {}): FoundThrough => ({
  kind: InstagramCreatorFoundThroughKind.HASHTAG,
  source: 'ainotetaker',
  url: VIDEO_URL,
  foundAt: FIRST_READ,
  ...overrides,
})

const delivery = (
  overrides: Partial<InstagramCreatorDelivery> = {},
): InstagramCreatorDelivery => ({
  readAt: FIRST_READ,
  language: InstagramLanguage.ENGLISH,
  accountType: InstagramAccountType.CREATOR,
  area: InstagramCreatorArea.PRODUCTIVITY,
  areaDetail: 'productivity tips',
  audience: 'remote workers',
  profileUnavailable: false,
  followers: followers(),
  foundThrough: [foundThrough()],
  connections: [connection()],
  hasPartnershipNotice: false,
  ...overrides,
})

const emptyDelivery = (
  overrides: Partial<InstagramCreatorDelivery> = {},
): InstagramCreatorDelivery => ({
  readAt: FIRST_READ,
  language: InstagramLanguage.ENGLISH,
  foundThrough: [foundThrough()],
  notMeasured: ALL_REASONS,
  ...overrides,
})

describe('SaveInstagramCreatorUseCase', () => {
  let projectRepository: InMemoryProjectRepository
  let collectionRepository: InMemoryInstagramCollectionRepository
  let sessionRepository: InMemoryInstagramSessionRepository
  let creatorRepository: InMemoryInstagramCreatorRepository
  let project: Project
  let collection: InstagramCollection
  let sut: SaveInstagramCreatorUseCase

  const save = (
    creatorDelivery: InstagramCreatorDelivery,
    target: { handle?: string; projectId?: string; collectionId?: string } = {},
  ) =>
    sut.execute({
      projectId: target.projectId ?? project.id.toValue(),
      collectionId: target.collectionId ?? collection.id.toValue(),
      handle: target.handle ?? HANDLE,
      delivery: creatorDelivery,
    })

  const refusal = (creatorDelivery: InstagramCreatorDelivery, handle = HANDLE) =>
    save(creatorDelivery, { handle }).catch((caught: unknown) => caught)

  const refusedIssues = async (creatorDelivery: InstagramCreatorDelivery, handle = HANDLE) => {
    const error = await refusal(creatorDelivery, handle)

    if (!(error instanceof FieldsValidationError)) {
      throw new Error('The creator was not refused by its fields')
    }

    return error.fields.map(({ field, code }) => ({ field, code }))
  }

  const conflictingFields = async (creatorDelivery: InstagramCreatorDelivery) => {
    const error = await refusal(creatorDelivery)

    if (!(error instanceof InstagramPartAlreadySavedError)) {
      throw new Error('The creator was not refused by a conflict')
    }

    return error.fields
  }

  beforeEach(() => {
    projectRepository = new InMemoryProjectRepository()
    collectionRepository = new InMemoryInstagramCollectionRepository()
    sessionRepository = new InMemoryInstagramSessionRepository(collectionRepository)
    creatorRepository = new InMemoryInstagramCreatorRepository()
    project = makeProject()
    projectRepository.items.push(project)
    collection = makeInstagramCollection({ projectId: project.id })
    collectionRepository.collections = [collection]
    sut = new SaveInstagramCreatorUseCase({
      project: projectRepository,
      instagramCollection: collectionRepository,
      instagramSession: sessionRepository,
      instagramCreator: creatorRepository,
    })
  })

  it('saves a new creator with its dates', async () => {
    const { creator, wasCreated } = await save(delivery())

    expect(wasCreated).toBe(true)
    expect(creator).toMatchObject({
      collectionId: collection.id,
      handle: HANDLE,
      language: InstagramLanguage.ENGLISH,
      readAt: new Date(FIRST_READ),
      followers: { value: 56700, readAt: new Date(FIRST_READ) },
      foundThrough: [{ source: 'ainotetaker', foundAt: new Date(FIRST_READ) }],
      connections: [{ brand: 'Fathom', readAt: new Date(FIRST_READ) }],
      notMeasured: {},
    })
    expect(creatorRepository.creators).toEqual([creator])
  })

  it('takes a handle with @ and capitals as the same creator', async () => {
    await save(delivery(), { handle: '@MPaige13' })

    const { creator, wasCreated } = await save(delivery(), { handle: HANDLE })

    expect(wasCreated).toBe(false)
    expect(creator.handle).toBe(HANDLE)
    expect(creatorRepository.creators).toHaveLength(1)
  })

  it('completes the empty fields, drops their reasons and keeps the first reading date', async () => {
    await save(emptyDelivery())

    const { creator, wasCreated } = await save(delivery({ readAt: LATER_READ }))

    expect(wasCreated).toBe(false)
    expect(creator).toMatchObject({
      readAt: new Date(FIRST_READ),
      accountType: InstagramAccountType.CREATOR,
      area: InstagramCreatorArea.PRODUCTIVITY,
      areaDetail: 'productivity tips',
      audience: 'remote workers',
      profileUnavailable: false,
      hasPartnershipNotice: false,
      notMeasured: {},
    })
  })

  it('fills followers that were not measured before', async () => {
    const first = await save(
      delivery({ followers: null, notMeasured: { followers: 'profile did not open' } }),
    )

    const { creator } = await save(delivery({ followers: followers({ readAt: LATER_READ }) }))

    expect(first.creator.followers).toBeNull()
    expect(first.creator.notMeasured).toEqual({ followers: 'profile did not open' })
    expect(creator.followers).toMatchObject({ value: 56700, readAt: new Date(LATER_READ) })
    expect(creator.notMeasured).toEqual({})
  })

  it('keeps the latest followers reading whatever the order of arrival', async () => {
    await save(delivery())

    const later = await save(delivery({ followers: followers({ value: 60000, readAt: LATER_READ }) }))
    const earlier = await save(
      delivery({ followers: followers({ value: 40000, readAt: EARLIER_READ }) }),
    )

    expect(later.creator.followers?.value).toBe(60000)
    expect(earlier.creator.followers?.value).toBe(60000)
  })

  it('erases nothing when the next delivery brings nulls and an empty list', async () => {
    const first = await save(delivery())

    const second = await save(emptyDelivery())
    const third = await save(delivery({ connections: [] }))

    expect(second.creator).toEqual(first.creator)
    expect(third.creator).toEqual(first.creator)
  })

  it('adds a connection to a list saved as empty', async () => {
    const first = await save(delivery({ connections: [] }))

    const { creator } = await save(delivery())

    expect(first.creator.connections).toEqual([])
    expect(creator.connections).toEqual([expect.objectContaining({ brand: 'Fathom' })])
  })

  it('records an empty list over connections that were not measured', async () => {
    await save(emptyDelivery())

    const { creator } = await save(emptyDelivery({ connections: [], notMeasured: {} }))

    expect(creator.connections).toEqual([])
    expect(creator.notMeasured).not.toHaveProperty('connections')
  })

  it('keeps one creator cited by two brands, found from two sources', async () => {
    await save(delivery())

    const { creator } = await save(
      delivery({
        readAt: LATER_READ,
        foundThrough: [
          foundThrough({ kind: InstagramCreatorFoundThroughKind.TAGGED, source: 'otter_ai' }),
        ],
        connections: [connection({ brand: 'Otter', url: OTHER_VIDEO_URL })],
      }),
    )

    expect(creatorRepository.creators).toHaveLength(1)
    expect(creator.foundThrough.map((found) => found.source)).toEqual(['ainotetaker', 'otter_ai'])
    expect(creator.connections?.map((item) => item.brand)).toEqual(['Fathom', 'Otter'])
  })

  it('keeps apart the items that differ only by their kind', async () => {
    await save(delivery())

    const { creator } = await save(
      delivery({
        foundThrough: [foundThrough({ kind: InstagramCreatorFoundThroughKind.TAGGED })],
        connections: [connection({ kind: InstagramCreatorConnectionKind.COUPON })],
      }),
    )

    expect(creator.foundThrough.map((found) => found.kind)).toEqual(['hashtag', 'tagged'])
    expect(creator.connections?.map((item) => item.kind)).toEqual(['tag', 'coupon'])
  })

  it('keeps the saved item when the same item comes with another link and date', async () => {
    const first = await save(delivery())

    const { creator } = await save(
      delivery({
        foundThrough: [foundThrough({ url: OTHER_VIDEO_URL, foundAt: LATER_READ })],
        connections: [connection({ readAt: LATER_READ })],
      }),
    )

    expect(creator.foundThrough).toEqual(first.creator.foundThrough)
    expect(creator.connections).toEqual(first.creator.connections)
  })

  it('keeps once an item repeated inside one delivery', async () => {
    const { creator } = await save(
      delivery({
        foundThrough: [foundThrough(), foundThrough()],
        connections: [connection(), connection()],
      }),
    )

    expect(creator.foundThrough).toHaveLength(1)
    expect(creator.connections).toHaveLength(1)
  })

  it('refuses another value for saved fields and saves nothing', async () => {
    const first = await save(delivery())

    const fields = await conflictingFields(
      delivery({
        area: InstagramCreatorArea.SALES,
        audience: 'sales teams',
        connections: [connection({ brand: 'Otter' })],
      }),
    )

    expect(fields).toEqual(['area', 'audience'])
    expect(creatorRepository.creators).toEqual([first.creator])
  })

  it('saves the language of the video and refuses another one afterwards', async () => {
    const { creator } = await save(delivery({ language: InstagramLanguage.PORTUGUESE }))

    const fields = await conflictingFields(delivery({ language: InstagramLanguage.ENGLISH }))

    expect(creator.language).toBe(InstagramLanguage.PORTUGUESE)
    expect(fields).toEqual(['language'])
  })

  it('refuses each empty field that has no reason', async () => {
    const issues = await refusedIssues(emptyDelivery({ notMeasured: {} }))

    expect(issues).toEqual(
      MEASURED_FIELDS.map((field) => ({
        field,
        code: CompetitorAnalysisErrorCode.NOT_MEASURED_WITHOUT_REASON,
      })),
    )
    expect(creatorRepository.creators).toEqual([])
  })

  it('refuses a reason for a measured field and for an unknown field', async () => {
    const issues = await refusedIssues(
      delivery({ notMeasured: { area: 'not read', followerCount: 'not read' } }),
    )

    expect(issues).toEqual([
      { field: 'area', code: CompetitorAnalysisErrorCode.REASON_FOR_MEASURED_FIELD },
      { field: 'notMeasured.followerCount', code: FieldErrorCode.INVALID_OPTION },
    ])
  })

  it.each([
    ['date', { readAt: '' }, 'followers.readAt', FieldErrorCode.REQUIRED],
    ['source', { sourceUrl: '' }, 'followers.sourceUrl', CompetitorAnalysisErrorCode.INVALID_URL],
    ['published number', { asPublished: ' ' }, 'followers.asPublished', FieldErrorCode.REQUIRED],
    [
      'Instagram only mark',
      { isInstagramOnly: false as true },
      'followers.isInstagramOnly',
      FieldErrorCode.INVALID_OPTION,
    ],
  ])('refuses followers without %s', async (_label, overrides, field, code) => {
    const issues = await refusedIssues(delivery({ followers: followers(overrides) }))

    expect(issues).toEqual([{ field, code }])
    expect(creatorRepository.creators).toEqual([])
  })

  it('refuses a creator found through nothing', async () => {
    const issues = await refusedIssues(delivery({ foundThrough: [] }))

    expect(issues).toEqual([{ field: 'foundThrough', code: FieldErrorCode.REQUIRED }])
  })

  it('refuses links that are not http links', async () => {
    const issues = await refusedIssues(
      delivery({
        foundThrough: [foundThrough({ url: 'a list' })],
        connections: [connection({ url: 'a post' })],
      }),
    )

    expect(issues).toEqual([
      { field: 'foundThrough[0].url', code: CompetitorAnalysisErrorCode.INVALID_URL },
      { field: 'connections[0].url', code: CompetitorAnalysisErrorCode.INVALID_URL },
    ])
  })

  it('refuses a handle with nothing but @', async () => {
    const issues = await refusedIssues(delivery(), '@')

    expect(issues).toEqual([{ field: 'handle', code: FieldErrorCode.REQUIRED }])
  })

  it.each(['mpaige 13', 'mpaige13, other', 'mpaige-13', 'joão', 'a'.repeat(31)])(
    'refuses the handle %j',
    async (handle) => {
      const issues = await refusedIssues(delivery(), handle)

      expect(issues).toEqual([{ field: 'handle', code: CompetitorAnalysisErrorCode.INVALID_HANDLE }])
      expect(creatorRepository.creators).toEqual([])
    },
  )

  it('accepts a handle with dots, underscores, numbers and 30 characters', async () => {
    const handle = `m.paige_13${'a'.repeat(20)}`

    const { creator } = await save(delivery(), { handle })

    expect(creator.handle).toBe(handle)
  })

  describe.each(['areaDetail', 'audience'] as const)('the text of %s', (field) => {
    it.each([
      ['blank', '   ', FieldErrorCode.REQUIRED],
      ['an e-mail', 'ana@example.com', CompetitorAnalysisErrorCode.PERSON_HANDLE_NOT_ALLOWED],
      ['an @ handle', 'fans of @mpaige13', CompetitorAnalysisErrorCode.PERSON_HANDLE_NOT_ALLOWED],
      ['too long', 'a'.repeat(201), FieldErrorCode.TOO_LONG],
    ])('is refused when it is %s', async (_label, value, code) => {
      const issues = await refusedIssues(delivery({ [field]: value }))

      expect(issues).toEqual([{ field, code }])
      expect(creatorRepository.creators).toEqual([])
    })

    it('is accepted with 200 characters and an @ on its own', async () => {
      const value = `tips @ work ${'a'.repeat(188)}`

      const { creator } = await save(delivery({ [field]: value }))

      expect(creator[field]).toBe(value)
    })
  })

  it('refuses the account of a competitor', async () => {
    sessionRepository.profiles = [
      makeInstagramProfile({
        collectionId: collection.id,
        handle: 'MPaige13',
        competitorId: createID(),
      }),
    ]

    const issues = await refusedIssues(delivery(), `@${HANDLE}`)

    expect(issues).toEqual([
      { field: 'handle', code: CompetitorAnalysisErrorCode.COMPETITOR_ACCOUNT_IS_NOT_CREATOR },
    ])
    expect(creatorRepository.creators).toEqual([])
  })

  it('accepts an account whose profile is not of a competitor', async () => {
    sessionRepository.profiles = [
      makeInstagramProfile({ collectionId: collection.id, handle: HANDLE }),
    ]

    const { wasCreated } = await save(delivery())

    expect(wasCreated).toBe(true)
  })

  it('refuses the collection of another project', async () => {
    const otherProject = makeProject()

    projectRepository.items.push(otherProject)

    await expect(
      save(delivery(), { projectId: otherProject.id.toValue() }),
    ).rejects.toMatchObject({ response: { code: 'INSTAGRAM_COLLECTION_NOT_FOUND' } })
    expect(creatorRepository.creators).toEqual([])
  })

  it('refuses an unknown project', async () => {
    await expect(save(delivery(), { projectId: createID().toValue() })).rejects.toMatchObject({
      response: { code: 'PROJECT_NOT_FOUND' },
    })
    expect(creatorRepository.creators).toEqual([])
  })
})
