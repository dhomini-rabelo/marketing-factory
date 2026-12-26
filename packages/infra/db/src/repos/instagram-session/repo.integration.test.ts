import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createID } from '@domain/base'
import {
  InstagramCollection,
  InstagramFormat,
  InstagramHashtag,
  InstagramHashtagStatus,
  InstagramLanguage,
  InstagramLink,
  InstagramLinkOrigin,
  InstagramOpenedBy,
  InstagramPlace,
  InstagramProfile,
  InstagramSession,
  InstagramSessionPage,
  InstagramSessionState,
  InstagramTopic,
} from '@domain/competitor-analysis'
import { Project, ProjectPhase, ProjectPlatform } from '@domain/projects'
import { createTempDatabase, TempDatabase } from '@infra/db/__tests__/temp-database'
import { SqliteInstagramCollectionRepository } from '@infra/db/repos/instagram-collection/repo'
import { SqliteInstagramSessionRepository } from '@infra/db/repos/instagram-session/repo'
import { SqliteProjectRepository } from '@infra/db/repos/project/repo'

describe('SqliteInstagramSessionRepository', () => {
  let temp: TempDatabase
  let sut: SqliteInstagramSessionRepository
  let collectionRepository: SqliteInstagramCollectionRepository
  let collection: InstagramCollection

  const createCollection = async () => {
    const project = Project.create({
      name: 'Project',
      platform: ProjectPlatform.WEB,
      phase: ProjectPhase.NO_CUSTOMERS,
      description: 'Description',
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    await new SqliteProjectRepository(temp.database).create(project)

    return collectionRepository.createCollection(
      InstagramCollection.create({
        projectId: project.id,
        startedAt: new Date('2026-12-26'),
        stepOneStartedAt: null,
        openedBy: InstagramOpenedBy.GROK_LOGIN_READING,
        createdAt: new Date('2026-12-26T10:00:00.000Z'),
      }),
    )
  }

  const startFirstStep = () =>
    InstagramCollection.reference(collection.id, {
      ...collection.props,
      stepOneStartedAt: new Date('2026-12-27'),
    })

  const makeSession = (overrides: Partial<InstagramSession> = {}): InstagramSession => ({
    collectionId: collection.id,
    step: 1,
    number: 1,
    readAt: new Date('2026-12-26T18:33:38.000Z'),
    latestReadAt: new Date('2026-12-26T19:00:00.000Z'),
    notice: 'Aviso',
    missing: [{ part: 'hashtags', reason: 'faltam 36' }],
    notMeasured: [{ item: '/reel/X/', reason: 'não abriu' }],
    recordCount: 3,
    ...overrides,
  })

  const makePage = (number: number, sessionNumber = 1): InstagramSessionPage => ({
    collectionId: collection.id,
    step: 1,
    sessionNumber,
    number,
    url: `https://www.instagram.com/explore/tags/tag${number}/`,
    place: InstagramPlace.EXTERNAL,
  })

  const makeProfile = (): InstagramProfile => ({
    collectionId: collection.id,
    handle: 'brand',
    competitorId: createID(),
    confirmationEvidence: 'Link na bio',
    language: InstagramLanguage.PORTUGUESE,
    followers: 56700,
    followersReadAt: new Date('2026-12-26'),
    followersSource: 'https://www.instagram.com/brand/',
    notMeasured: { bio: 'não aparece' },
  })

  const makeHashtag = (): InstagramHashtag => ({
    collectionId: collection.id,
    tag: 'ainotetaker',
    topic: InstagramTopic.AI_MEETING_NOTES,
    language: InstagramLanguage.ENGLISH,
    status: InstagramHashtagStatus.REJECTED,
    reason: 'Fora do assunto',
  })

  const makeLink = (overrides: Partial<InstagramLink> = {}): InstagramLink => ({
    collectionId: collection.id,
    origin: InstagramLinkOrigin.VIDEO_TAB,
    source: 'brand',
    code: 'DgFw8w-xrJD',
    position: 2,
    format: InstagramFormat.CAROUSEL,
    videoTabViews: 34_100_000,
    videoTabViewsReason: 'Motivo',
    readAt: new Date('2026-12-26T18:33:38.000Z'),
    openedVideo: {
      author: 'brand',
      publishedAtText: '2 d',
      language: InstagramLanguage.OTHER,
      likesText: '54,3 mil',
      commentsText: '8.115',
      matchesTopic: false,
      reason: 'Outro assunto',
      caption: 'Legenda',
      likesReadAt: new Date('2026-12-26T18:33:38.000Z'),
      commentsReadAt: new Date('2026-12-27T18:33:38.000Z'),
    },
    ...overrides,
  })

  const makeState = (overrides: Partial<InstagramSessionState> = {}): InstagramSessionState => ({
    collection: startFirstStep(),
    session: makeSession(),
    pages: [makePage(1)],
    profiles: [makeProfile()],
    hashtags: [makeHashtag()],
    links: [makeLink()],
    ...overrides,
  })

  const listStored = async () => ({
    collection: await collectionRepository.findCollection({
      projectId: collection.props.projectId,
    }),
    sessions: await sut.listSessions(collection.id),
    pages: await sut.listPages(collection.id),
    profiles: await sut.listProfiles(collection.id),
    hashtags: await sut.listHashtags(collection.id),
    links: await sut.listLinks(collection.id),
  })

  beforeEach(async () => {
    temp = createTempDatabase()
    collectionRepository = new SqliteInstagramCollectionRepository(temp.database)
    sut = new SqliteInstagramSessionRepository(temp.database)
    collection = await createCollection()
  })

  afterEach(() => {
    temp.dispose()
  })

  it('reads every column of a saved session back', async () => {
    const state = makeState()

    await sut.saveSession(state)

    await expect(listStored()).resolves.toEqual({
      collection: state.collection,
      sessions: [state.session],
      pages: state.pages,
      profiles: state.profiles,
      hashtags: state.hashtags,
      links: state.links,
    })
    await expect(
      sut.findSession({ collectionId: collection.id, step: 1, number: 1 }),
    ).resolves.toEqual(state.session)
  })

  it('reads empty values back as empty', async () => {
    const state = makeState({
      session: makeSession({ notice: null, missing: [], notMeasured: [] }),
      profiles: [
        {
          ...makeProfile(),
          competitorId: null,
          confirmationEvidence: null,
          language: null,
          followers: null,
          followersReadAt: null,
          followersSource: null,
          notMeasured: {},
        },
      ],
      hashtags: [{ ...makeHashtag(), language: null, reason: null }],
      links: [makeLink({ videoTabViews: null, videoTabViewsReason: null, openedVideo: null })],
    })

    await sut.saveSession(state)

    await expect(listStored()).resolves.toMatchObject({
      sessions: [state.session],
      profiles: state.profiles,
      hashtags: state.hashtags,
      links: state.links,
    })
  })

  it('updates rows with the same key and keeps the ones left out', async () => {
    await sut.saveSession(
      makeState({ links: [makeLink(), makeLink({ code: 'DY5X72kxE-4' })] }),
    )
    const changedLink = makeLink({
      position: 5,
      format: InstagramFormat.VIDEO,
      videoTabViews: 40_000_000,
      videoTabViewsReason: 'Outro motivo',
      readAt: new Date('2026-12-28T10:00:00.000Z'),
      openedVideo: {
        author: 'other',
        publishedAtText: '3 d',
        language: InstagramLanguage.ENGLISH,
        likesText: '60 mil',
        commentsText: '9.000',
        matchesTopic: true,
        reason: 'Mesmo assunto',
        caption: 'Outra legenda',
        likesReadAt: new Date('2026-12-28T10:00:00.000Z'),
        commentsReadAt: new Date('2026-12-29T10:00:00.000Z'),
      },
    })
    const changed = makeState({
      session: makeSession({
        readAt: new Date('2026-12-28T09:00:00.000Z'),
        latestReadAt: new Date('2026-12-28T10:00:00.000Z'),
        notice: null,
        missing: [{ part: 'perfis', reason: 'faltam 2' }],
        notMeasured: [{ item: '/p/Y/', reason: 'sumiu' }],
        recordCount: 4,
      }),
      pages: [
        {
          ...makePage(1),
          url: 'https://www.instagram.com/explore/tags/other/',
          place: InstagramPlace.INSTAGRAM,
        },
      ],
      profiles: [
        {
          ...makeProfile(),
          competitorId: createID(),
          confirmationEvidence: 'Site oficial',
          language: InstagramLanguage.ENGLISH,
          followers: 57000,
          followersReadAt: new Date('2026-12-28'),
          followersSource: 'https://example.com/brand',
          notMeasured: { posts: 'não abriu' },
        },
      ],
      hashtags: [
        {
          ...makeHashtag(),
          topic: InstagramTopic.TRANSCRIPTION,
          language: InstagramLanguage.PORTUGUESE,
          status: InstagramHashtagStatus.APPROVED,
          reason: 'Dentro do assunto',
        },
      ],
      links: [changedLink],
    })

    await sut.saveSession(changed)

    await expect(listStored()).resolves.toMatchObject({
      sessions: [changed.session],
      pages: changed.pages,
      profiles: changed.profiles,
      hashtags: changed.hashtags,
      links: [changed.links[0], makeLink({ code: 'DY5X72kxE-4' })],
    })
  })

  it('lists sessions and pages in order and ignores other collections', async () => {
    await sut.saveSession(
      makeState({ session: makeSession({ number: 2 }), pages: [makePage(1, 2)] }),
    )
    await sut.saveSession(makeState({ pages: [makePage(2), makePage(1)] }))

    const sessions = await sut.listSessions(collection.id)
    const pages = await sut.listPages(collection.id)

    expect(sessions.map((session) => session.number)).toEqual([1, 2])
    expect(pages).toEqual([makePage(1), makePage(2), makePage(1, 2)])
    await expect(sut.listSessions(createID())).resolves.toEqual([])
    await expect(
      sut.findSession({ collectionId: collection.id, step: 2, number: 1 }),
    ).resolves.toBeNull()
  })

  it('leaves no row behind when the saving fails in the middle', async () => {
    const state = makeState({
      links: [makeLink(), makeLink({ code: 'DY5X72kxE-4', position: null as unknown as number })],
    })

    await expect(sut.saveSession(state)).rejects.toThrow('NOT NULL constraint failed')

    await expect(listStored()).resolves.toEqual({
      collection,
      sessions: [],
      pages: [],
      profiles: [],
      hashtags: [],
      links: [],
    })
  })
})
