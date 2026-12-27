import { beforeEach, describe, expect, it } from 'vitest'
import { ID } from '@domain/base'
import { makeCompetitor } from '@domain/competitor-analysis/application/__tests__/factories/competitor'
import { makeInstagramCollection } from '@domain/competitor-analysis/application/__tests__/factories/instagram-collection'
import { makeProject } from '@domain/competitor-analysis/application/__tests__/factories/project'
import { InMemoryCompetitorRepository } from '@domain/competitor-analysis/application/__tests__/repositories/competitor'
import { InMemoryInstagramCollectionRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-collection'
import { InMemoryInstagramSessionRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-session'
import { InMemoryProjectRepository } from '@domain/competitor-analysis/application/__tests__/repositories/project'
import { InstagramBlockMismatchError } from '@domain/competitor-analysis/application/errors/instagram-block-mismatch-error'
import { InstagramBlockTruncatedError } from '@domain/competitor-analysis/application/errors/instagram-block-truncated-error'
import { InstagramPartAlreadySavedError } from '@domain/competitor-analysis/application/errors/instagram-part-already-saved-error'
import type {
  InstagramHashtagRecord,
  InstagramLinkRecord,
  InstagramProfileRecord,
  InstagramSessionBlock,
  InstagramSessionRecord,
} from '@domain/competitor-analysis/application/use-cases/instagram/save-instagram-session/instagram-session-block'
import { SaveInstagramSessionUseCase } from '@domain/competitor-analysis/application/use-cases/instagram/save-instagram-session/save-instagram-session'
import {
  InstagramCollection,
  InstagramOpenedBy,
} from '@domain/competitor-analysis/enterprise/entities/instagram-collection'
import { InstagramHashtagStatus } from '@domain/competitor-analysis/enterprise/entities/instagram-hashtag'
import {
  InstagramFormat,
  InstagramLinkOrigin,
} from '@domain/competitor-analysis/enterprise/entities/instagram-link'
import { InstagramLanguage } from '@domain/competitor-analysis/enterprise/entities/instagram-profile'
import {
  InstagramPlace,
  InstagramRecordType,
} from '@domain/competitor-analysis/enterprise/entities/instagram-session'
import { InstagramTopic } from '@domain/competitor-analysis/enterprise/entities/instagram-topic'
import { FieldsValidationError, Project } from '@domain/projects'

const FIRST_READ = '2026-12-26T15:00:00-03:00'
const LATER_READ = '2026-12-26T18:00:00-03:00'
const EARLIER_READ = '2026-12-26T12:00:00-03:00'
const POST_LINK = 'https://www.instagram.com/p/DgFw8w-xrJD/'

const hashtag = (overrides: Partial<InstagramHashtagRecord> = {}): InstagramHashtagRecord => ({
  type: InstagramRecordType.HASHTAG,
  tag: 'ainotetaker',
  topic: InstagramTopic.AI_MEETING_NOTES,
  language: InstagramLanguage.ENGLISH,
  status: InstagramHashtagStatus.APPROVED,
  ...overrides,
})

const profile = (overrides: Partial<InstagramProfileRecord> = {}): InstagramProfileRecord => ({
  type: InstagramRecordType.PROFILE,
  handle: 'mpaige13',
  language: InstagramLanguage.ENGLISH,
  followers: 56700,
  followersReadAt: '2026-12-26',
  followersSource: 'https://www.instagram.com/mpaige13/',
  ...overrides,
})

const link = (overrides: Partial<InstagramLinkRecord> = {}): InstagramLinkRecord => ({
  type: InstagramRecordType.LINK,
  origin: InstagramLinkOrigin.VIDEO_TAB,
  source: 'mpaige13',
  position: 1,
  format: InstagramFormat.VIDEO,
  link: POST_LINK,
  videoTabViews: 12600,
  openedVideo: {
    author: 'mpaige13',
    caption: 'meeting notes',
    likesText: '1.200',
    commentsText: '30',
  },
  ...overrides,
})

describe('SaveInstagramSessionUseCase', () => {
  let projectRepository: InMemoryProjectRepository
  let competitorRepository: InMemoryCompetitorRepository
  let collectionRepository: InMemoryInstagramCollectionRepository
  let sessionRepository: InMemoryInstagramSessionRepository
  let project: Project
  let collection: InstagramCollection
  let sut: SaveInstagramSessionUseCase

  const openCollection = (openedBy = InstagramOpenedBy.GROK_LOGIN_READING) => {
    collection = makeInstagramCollection({
      projectId: project.id,
      startedAt: new Date('2026-12-26'),
      openedBy,
    })
    collectionRepository.collections = [collection]
  }

  const block = (
    records: InstagramSessionRecord[] = [],
    overrides: Partial<InstagramSessionBlock> = {},
  ): InstagramSessionBlock => ({
    collectionStartedAt: '2026-12-26',
    step: 1,
    session: 1,
    readAt: FIRST_READ,
    pages: [],
    records,
    notMeasured: [],
    notice: null,
    missing: [],
    recordCount: records.length,
    end: true,
    ...overrides,
  })

  const save = (sessionBlock: InstagramSessionBlock) =>
    sut.execute({
      projectId: project.id.toValue(),
      collectionId: 'latest',
      step: sessionBlock.step,
      number: sessionBlock.session,
      block: sessionBlock,
    })

  const page = (number: number, url = `https://www.instagram.com/explore/tags/tag${number}/`) => ({
    number,
    url,
    place: InstagramPlace.INSTAGRAM,
  })

  const storedRows = () => ({
    sessions: sessionRepository.sessions,
    pages: sessionRepository.pages,
    profiles: sessionRepository.profiles,
    hashtags: sessionRepository.hashtags,
    links: sessionRepository.links,
  })

  const emptyRows = { sessions: [], pages: [], profiles: [], hashtags: [], links: [] }

  const refusedFields = async (sessionBlock: InstagramSessionBlock): Promise<string[]> => {
    const error = await save(sessionBlock).catch((caught: unknown) => caught)

    if (error instanceof InstagramPartAlreadySavedError) {
      return error.fields
    }

    if (error instanceof FieldsValidationError) {
      return error.fields.map((issue) => issue.field)
    }

    throw new Error('The block was not refused by its fields')
  }

  beforeEach(() => {
    projectRepository = new InMemoryProjectRepository()
    competitorRepository = new InMemoryCompetitorRepository()
    collectionRepository = new InMemoryInstagramCollectionRepository()
    sessionRepository = new InMemoryInstagramSessionRepository(collectionRepository)
    project = makeProject()
    projectRepository.items.push(project)
    openCollection()
    sut = new SaveInstagramSessionUseCase({
      project: projectRepository,
      competitor: competitorRepository,
      instagramCollection: collectionRepository,
      instagramSession: sessionRepository,
    })
  })

  it('saves the session with its pages and records and starts the first step', async () => {
    const { session, wasCreated } = await save(
      block([hashtag(), profile(), link()], {
        pages: [page(1)],
        notMeasured: [{ item: 'https://www.instagram.com/p/Dex7_dYBDo4_/', reason: 'gone' }],
        missing: [{ part: 'hashtags', reason: '36 left' }],
      }),
    )

    expect(wasCreated).toBe(true)
    expect(session).toMatchObject({
      recordCount: 3,
      readAt: new Date(FIRST_READ),
      missing: [{ part: 'hashtags', reason: '36 left' }],
      notMeasured: [{ item: 'https://www.instagram.com/p/Dex7_dYBDo4_/', reason: 'gone' }],
    })
    expect(sessionRepository.pages).toHaveLength(1)
    expect(sessionRepository.hashtags).toHaveLength(1)
    expect(sessionRepository.profiles[0]).toMatchObject({
      followers: 56700,
      followersReadAt: new Date('2026-12-26'),
    })
    expect(sessionRepository.links[0]).toMatchObject({
      code: 'DgFw8w-xrJD',
      videoTabViews: 12600,
      readAt: new Date(FIRST_READ),
      openedVideo: {
        likesReadAt: new Date(FIRST_READ),
        commentsReadAt: new Date(FIRST_READ),
      },
    })
    expect(collectionRepository.collections[0].props.stepOneStartedAt).toEqual(
      new Date('2026-12-26'),
    )
  })

  it.each([
    {
      name: 'truncated',
      overrides: { recordCount: 9 },
      error: InstagramBlockTruncatedError,
    },
    {
      name: 'of another collection',
      overrides: { collectionStartedAt: '2026-11-01' },
      error: InstagramBlockMismatchError,
    },
  ])('saves nothing from a block $name', async ({ overrides, error }) => {
    await expect(save(block([hashtag()], overrides))).rejects.toThrow(error)

    expect(storedRows()).toEqual(emptyRows)
    expect(collectionRepository.collections[0].props.stepOneStartedAt).toBeNull()
  })

  it('does not repeat rows when the same block is sent again', async () => {
    const sent = block([hashtag(), profile(), link()], { pages: [page(1)] })
    await save(sent)
    const firstRows = structuredClone(storedRows())

    const { wasCreated } = await save(sent)

    expect(wasCreated).toBe(false)
    expect(structuredClone(storedRows())).toEqual(firstRows)
  })

  it('adds the new pages and records of a session that grew', async () => {
    await save(block([hashtag()], { pages: [page(1)], missing: [{ part: 'a', reason: 'b' }] }))

    await save(
      block([hashtag(), link()], { pages: [page(1), page(2)], readAt: LATER_READ, notice: 'slow' }),
    )

    expect(sessionRepository.pages).toHaveLength(2)
    expect(sessionRepository.hashtags).toHaveLength(1)
    expect(sessionRepository.links).toHaveLength(1)
    expect(sessionRepository.sessions).toEqual([
      expect.objectContaining({
        readAt: new Date(FIRST_READ),
        latestReadAt: new Date(LATER_READ),
        recordCount: 2,
        notice: 'slow',
        missing: [],
      }),
    ])
  })

  it('keeps the progress of the newest delivery when an older block arrives', async () => {
    await save(block([hashtag(), link()], { readAt: LATER_READ, notice: 'newest' }))

    await save(
      block([hashtag()], { notice: 'old', missing: [{ part: 'links', reason: 'not yet' }] }),
    )

    expect(sessionRepository.sessions[0]).toMatchObject({
      readAt: new Date(LATER_READ),
      latestReadAt: new Date(LATER_READ),
      recordCount: 2,
      notice: 'newest',
      missing: [],
    })
  })

  it('keeps the progress of the bigger block when both were read at the same instant', async () => {
    await save(block([hashtag(), link()], { notice: 'grown' }))

    await save(
      block([hashtag()], { notice: 'small', missing: [{ part: 'links', reason: 'not yet' }] }),
    )

    expect(sessionRepository.sessions[0]).toMatchObject({
      recordCount: 2,
      notice: 'grown',
      missing: [],
    })
  })

  it('takes the date of the first block in a collection opened by the external pages', async () => {
    openCollection(InstagramOpenedBy.EXTERNAL_PAGES)
    const otherDate = { collectionStartedAt: '2026-12-28' }

    await save(block([hashtag()], otherDate))
    await save(block([], { ...otherDate, session: 2 }))

    expect(sessionRepository.sessions).toHaveLength(2)
    expect(collectionRepository.collections[0].props).toMatchObject({
      startedAt: new Date('2026-12-26'),
      stepOneStartedAt: new Date('2026-12-28'),
    })
    await expect(
      save(block([], { session: 3, collectionStartedAt: '2026-12-29' })),
    ).rejects.toThrow(InstagramBlockMismatchError)
  })

  it('takes the collection date after a pasted block that was read before it', async () => {
    openCollection(InstagramOpenedBy.EXTERNAL_PAGES)

    await save(block([hashtag()], { collectionStartedAt: '2026-12-25' }))
    await save(block([link()], { session: 2, collectionStartedAt: '2026-12-26' }))

    expect(sessionRepository.sessions).toHaveLength(2)
    expect(collectionRepository.collections[0].props.stepOneStartedAt).toEqual(
      new Date('2026-12-25'),
    )
  })

  it.each([
    { field: 'followersReadAt', overrides: { followersReadAt: null } },
    { field: 'followersSource', overrides: { followersSource: undefined } },
  ])('refuses followers without $field and saves nothing', async ({ field, overrides }) => {
    const fields = await refusedFields(block([hashtag(), profile(overrides)]))

    expect(fields).toEqual([`records[1].${field}`])
    expect(storedRows()).toEqual(emptyRows)
  })

  it('refuses the fields of every invalid profile at once', async () => {
    const fields = await refusedFields(
      block([
        profile({ followersReadAt: null }),
        profile({ handle: 'other', followersSource: null }),
      ]),
    )

    expect(fields).toEqual(['records[0].followersReadAt', 'records[1].followersSource'])
    expect(storedRows()).toEqual(emptyRows)
  })

  it('refuses a competitor without evidence or that is not of the project', async () => {
    const competitor = makeCompetitor({ projectId: project.id })
    competitorRepository.items.push(competitor)
    const competitorId = competitor.id.toValue()

    expect(await refusedFields(block([profile({ competitorId })]))).toEqual([
      'records[0].confirmationEvidence',
    ])
    expect(
      await refusedFields(
        block([profile({ competitorId: new ID().toValue(), confirmationEvidence: 'bio link' })]),
      ),
    ).toEqual(['records[0].competitorId'])
    expect(storedRows()).toEqual(emptyRows)

    await save(block([profile({ competitorId, confirmationEvidence: 'bio link' })]))

    expect(sessionRepository.profiles[0].competitorId).toEqual(competitor.id)
  })

  it('refuses a link that has no readable post code', async () => {
    const unreadable = link({ link: 'https://www.instagram.com/p/Dex7_dYBDo4_/' })

    expect(await refusedFields(block([unreadable]))).toEqual(['records[0].link'])
    expect(storedRows()).toEqual(emptyRows)
  })

  it('refuses the whole block when a saved value or page changes', async () => {
    await save(block([hashtag(), link()], { pages: [page(1)] }))
    const firstRows = structuredClone(storedRows())

    const fields = await refusedFields(
      block([hashtag({ status: InstagramHashtagStatus.REJECTED }), profile()], {
        session: 1,
        pages: [page(1, 'https://www.instagram.com/explore/tags/other/'), page(2)],
      }),
    )

    expect(fields).toEqual(['pages[0].url', 'records[0].status'])
    expect(structuredClone(storedRows())).toEqual(firstRows)
  })

  it.each([
    { field: 'author', openedVideo: { author: 'someone' } },
    { field: 'caption', openedVideo: { caption: 'another caption' } },
  ])('refuses another $field of an opened video', async ({ field, openedVideo }) => {
    await save(block([link()]))

    const fields = await refusedFields(
      block([link({ openedVideo })], { session: 2, readAt: LATER_READ }),
    )

    expect(fields).toEqual([`records[0].openedVideo.${field}`])
    expect(sessionRepository.sessions).toHaveLength(1)
  })

  describe('a hashtag read again in another session', () => {
    const notOpened = hashtag({
      status: InstagramHashtagStatus.NOT_OPENED,
      language: null,
      reason: 'no time left',
    })

    const saveInSecondSession = (record: InstagramHashtagRecord) =>
      save(block([record], { session: 2, readAt: LATER_READ }))

    it.each([
      { status: InstagramHashtagStatus.APPROVED, reason: null },
      { status: InstagramHashtagStatus.REJECTED, reason: 'off topic' },
      { status: InstagramHashtagStatus.NOT_OPENED, reason: 'login wall' },
    ])('completes a hashtag saved as not opened with $status', async ({ status, reason }) => {
      await save(block([notOpened]))

      await saveInSecondSession(hashtag({ status, reason }))

      expect(sessionRepository.hashtags).toEqual([
        expect.objectContaining({ status, reason, language: InstagramLanguage.ENGLISH }),
      ])
    })

    it('keeps the saved reason when a later delivery did not open the hashtag and gives none', async () => {
      await save(block([notOpened]))

      await saveInSecondSession(
        hashtag({ status: InstagramHashtagStatus.NOT_OPENED, reason: null }),
      )

      expect(sessionRepository.hashtags).toEqual([
        expect.objectContaining({
          status: InstagramHashtagStatus.NOT_OPENED,
          reason: 'no time left',
        }),
      ])
    })

    it.each([InstagramHashtagStatus.APPROVED, InstagramHashtagStatus.REJECTED])(
      'keeps a hashtag saved as %s when a later delivery did not open it',
      async (status) => {
        await save(block([hashtag({ status })]))

        await saveInSecondSession(notOpened)

        expect(sessionRepository.sessions).toHaveLength(2)
        expect(sessionRepository.hashtags).toEqual([
          expect.objectContaining({ status, reason: null, language: InstagramLanguage.ENGLISH }),
        ])
      },
    )

    it('refuses another topic for a hashtag saved as not opened', async () => {
      await save(block([notOpened]))

      const fields = await refusedFields(
        block([hashtag({ topic: InstagramTopic.TRANSCRIPTION })], { session: 2 }),
      )

      expect(fields).toEqual(['records[0].topic'])
    })
  })

  describe('followers of an account read again in another session', () => {
    const reread = (followersReadAt: string) =>
      block(
        [
          profile({
            followers: 60000,
            followersReadAt,
            followersSource: 'https://example.com/ranking',
          }),
        ],
        { session: 2 },
      )

    beforeEach(async () => {
      await save(block([profile()]))
    })

    it('takes number, date and source of a later reading', async () => {
      await save(reread('2026-12-27'))

      expect(sessionRepository.profiles).toEqual([
        expect.objectContaining({
          followers: 60000,
          followersReadAt: new Date('2026-12-27'),
          followersSource: 'https://example.com/ranking',
        }),
      ])
    })

    it.each(['2026-12-26', '2026-12-25'])('keeps the saved number for a reading of %s', async (date) => {
      await save(reread(date))

      expect(sessionRepository.sessions).toHaveLength(2)
      expect(sessionRepository.profiles[0]).toMatchObject({
        followers: 56700,
        followersReadAt: new Date('2026-12-26'),
        followersSource: 'https://www.instagram.com/mpaige13/',
      })
    })
  })

  it('keeps the reasons of a profile as a map of the fields still empty', async () => {
    const unread = { followers: null, followersReadAt: null, followersSource: null }
    await save(
      block([
        profile({
          ...unread,
          language: null,
          notMeasured: { followers: 'hidden', language: 'no captions' },
        }),
      ]),
    )

    expect(sessionRepository.profiles[0].notMeasured).toEqual({
      followers: 'hidden',
      language: 'no captions',
    })

    await save(block([profile({ language: null })], { session: 2 }))

    expect(sessionRepository.profiles[0].notMeasured).toEqual({ language: 'no captions' })
  })

  describe('a link read again in another session', () => {
    const reread = (readAt: string, overrides: Partial<InstagramLinkRecord> = {}) =>
      block(
        [
          link({
            position: 4,
            videoTabViews: 20000,
            openedVideo: { likesText: '2.000', commentsText: '45' },
            ...overrides,
          }),
        ],
        { session: 2, readAt },
      )

    const savedLink = {
      position: 1,
      videoTabViews: 12600,
      readAt: new Date(FIRST_READ),
      openedVideo: {
        likesText: '1.200',
        likesReadAt: new Date(FIRST_READ),
        commentsText: '30',
        commentsReadAt: new Date(FIRST_READ),
      },
    }

    beforeEach(async () => {
      await save(block([link()]))
    })

    it('takes numbers, position and dates of a later reading', async () => {
      await save(reread(LATER_READ))

      expect(sessionRepository.links).toHaveLength(1)
      expect(sessionRepository.links[0]).toMatchObject({
        position: 4,
        videoTabViews: 20000,
        readAt: new Date(LATER_READ),
        openedVideo: {
          author: 'mpaige13',
          likesText: '2.000',
          likesReadAt: new Date(LATER_READ),
          commentsText: '45',
          commentsReadAt: new Date(LATER_READ),
        },
      })
    })

    it.each([FIRST_READ, EARLIER_READ])('keeps the saved numbers for %s', async (readAt) => {
      await save(reread(readAt))

      expect(sessionRepository.sessions).toHaveLength(2)
      expect(sessionRepository.links[0]).toMatchObject(savedLink)
    })

    it('keeps numbers and dates when the later reading brings none', async () => {
      await save(
        reread(LATER_READ, {
          videoTabViews: null,
          videoTabViewsReason: 'not shown',
          openedVideo: null,
        }),
      )

      expect(sessionRepository.links[0]).toMatchObject({
        ...savedLink,
        videoTabViewsReason: null,
      })
    })

    it('treats the reel address of the same code as the same post', async () => {
      await save(reread(LATER_READ, { link: 'https://www.instagram.com/reel/DgFw8w-xrJD/' }))

      expect(sessionRepository.links).toHaveLength(1)
    })
  })
})
