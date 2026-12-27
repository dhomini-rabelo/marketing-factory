import { beforeEach, describe, expect, it } from 'vitest'
import { createID } from '@domain/base'
import { makeInstagramCollection } from '@domain/competitor-analysis/application/__tests__/factories/instagram-collection'
import { makeInstagramCreator } from '@domain/competitor-analysis/application/__tests__/factories/instagram-creator'
import { makeInstagramLink } from '@domain/competitor-analysis/application/__tests__/factories/instagram-link'
import {
  makeInstagramPost,
  makeInstagramPostTopic,
} from '@domain/competitor-analysis/application/__tests__/factories/instagram-post'
import { makeInstagramProfile } from '@domain/competitor-analysis/application/__tests__/factories/instagram-profile'
import { makeProject } from '@domain/competitor-analysis/application/__tests__/factories/project'
import { InMemoryInstagramCollectionRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-collection'
import { InMemoryInstagramCreatorRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-creator'
import { InMemoryInstagramPostRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-post'
import { InMemoryInstagramSessionRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-session'
import { InMemoryProjectRepository } from '@domain/competitor-analysis/application/__tests__/repositories/project'
import { makePostCode } from '@domain/competitor-analysis/application/__tests__/utils/make-post-code'
import { ListInstagramCreatorsUseCase } from '@domain/competitor-analysis/application/use-cases/instagram/list-instagram-creators/list-instagram-creators'
import { InstagramCollection } from '@domain/competitor-analysis/enterprise/entities/instagram-collection'
import type { InstagramCreator } from '@domain/competitor-analysis/enterprise/entities/instagram-creator'
import {
  InstagramFormat,
  InstagramLinkOrigin,
} from '@domain/competitor-analysis/enterprise/entities/instagram-link'
import {
  InstagramPost,
  InstagramPostTopic,
  InstagramTopicOrigin,
} from '@domain/competitor-analysis/enterprise/entities/instagram-post'
import { InstagramLanguage } from '@domain/competitor-analysis/enterprise/entities/instagram-profile'
import { InstagramTopic } from '@domain/competitor-analysis/enterprise/entities/instagram-topic'
import { Project } from '@domain/projects'

const HANDLE = 'notetaker'
const TAB_READ_AT = new Date('2026-12-26T15:33:38-03:00')
const OLD_VIEWS = [100, 200, 300, 400, 500]

describe('ListInstagramCreatorsUseCase', () => {
  let collectionRepository: InMemoryInstagramCollectionRepository
  let sessionRepository: InMemoryInstagramSessionRepository
  let postRepository: InMemoryInstagramPostRepository
  let creatorRepository: InMemoryInstagramCreatorRepository
  let project: Project
  let collection: InstagramCollection
  let sut: ListInstagramCreatorsUseCase
  let sequence: number

  beforeEach(() => {
    const projectRepository = new InMemoryProjectRepository()
    collectionRepository = new InMemoryInstagramCollectionRepository()
    sessionRepository = new InMemoryInstagramSessionRepository(collectionRepository)
    postRepository = new InMemoryInstagramPostRepository()
    creatorRepository = new InMemoryInstagramCreatorRepository()
    project = makeProject()
    collection = makeInstagramCollection({ projectId: project.id })
    projectRepository.items.push(project)
    collectionRepository.collections.push(collection)
    sequence = 0
    sut = new ListInstagramCreatorsUseCase({
      project: projectRepository,
      instagramCollection: collectionRepository,
      instagramSession: sessionRepository,
      instagramPost: postRepository,
      instagramCreator: creatorRepository,
    })
  })

  function saveCreator(overrides: Partial<InstagramCreator> = {}) {
    const creator = makeInstagramCreator({
      collectionId: collection.id,
      handle: HANDLE,
      ...overrides,
    })
    creatorRepository.creators.push(creator)

    return creator
  }

  function nextCode(publishedAt = '2026-10-01T12:00:00Z') {
    sequence += 1

    return makePostCode(publishedAt, sequence)
  }

  function saveTab(views: (number | null)[], handle = HANDLE) {
    const links = views.map((videoTabViews, index) =>
      makeInstagramLink({
        collectionId: collection.id,
        origin: InstagramLinkOrigin.VIDEO_TAB,
        source: handle,
        code: nextCode(`2026-10-${String(20 - index).padStart(2, '0')}T12:00:00Z`),
        position: index + 1,
        videoTabViews,
        readAt: TAB_READ_AT,
      }),
    )
    sessionRepository.links.push(...links)

    return links
  }

  function saveTabVideo(
    views: number,
    {
      handle = HANDLE,
      position = 6,
      publishedAt = '2025-01-01T12:00:00Z',
    }: { handle?: string; position?: number; publishedAt?: string } = {},
  ) {
    const link = makeInstagramLink({
      collectionId: collection.id,
      origin: InstagramLinkOrigin.VIDEO_TAB,
      source: handle,
      code: nextCode(publishedAt),
      position,
      videoTabViews: views,
      readAt: TAB_READ_AT,
    })
    sessionRepository.links.push(link)

    return link.code
  }

  function savePost(
    overrides: Partial<InstagramPost> = {},
    topics: Partial<InstagramPostTopic>[] = [{}],
  ) {
    const post = makeInstagramPost({
      collectionId: collection.id,
      code: nextCode(),
      account: HANDLE,
      ...overrides,
    })
    postRepository.states.push({ post, topics: topics.map(makeInstagramPostTopic) })

    return post
  }

  function facts(overrides: Partial<InstagramPost['facts']>) {
    return { ...makeInstagramPost().facts, ...overrides }
  }

  function execute(collectionId = 'latest') {
    return sut.execute({ projectId: project.id.toValue(), collectionId })
  }

  async function describeOnly() {
    const [creator] = (await execute()).creators

    return creator
  }

  function saveResult(views: number, handle: string) {
    const code = saveTabVideo(views, { handle })
    savePost({ account: handle, code, facts: facts({ publicPageViews: null }) })
  }

  function saveMeasuredCreators(amount: number, language = InstagramLanguage.ENGLISH) {
    return Array.from({ length: amount }, (_, index) => {
      const handle = `${language}-${index}`
      saveCreator({ handle, language, ...(index === 0 ? { connections: null } : {}) })
      const links = saveTab(
        OLD_VIEWS.map((views) => views * (index + 1)),
        handle,
      )

      return { handle, links }
    })
  }

  const emptySummary = (language: string) => ({
    language,
    total: 0,
    measured: 0,
    medianViews: null,
    aboveNormal: null,
    belowNormal: null,
    withoutResult: null,
    withResult: 0,
    medianTimesNormal: null,
    connectionsMeasured: 0,
    withConnection: null,
  })

  async function summarizeEnglish() {
    const { summary } = await execute()

    return summary.find(({ language }) => language === InstagramLanguage.ENGLISH)
  }

  it('answers without creators and with the three languages zeroed when nothing was saved', async () => {
    await expect(execute()).resolves.toEqual({
      collectionId: collection.id,
      creators: [],
      summary: [emptySummary('pt'), emptySummary('en'), emptySummary('other')],
    })
  })

  it('refuses a collection of another project', async () => {
    const other = makeInstagramCollection({ projectId: createID() })
    collectionRepository.collections.push(other)

    await expect(execute(other.id.toValue())).rejects.toMatchObject({
      response: { code: 'INSTAGRAM_COLLECTION_NOT_FOUND' },
    })
  })

  it('takes the habitual views from the video tab only, not from the read posts', async () => {
    saveCreator()
    saveTab(OLD_VIEWS)
    savePost({ facts: facts({ publicPageViews: 9_000_000 }) })

    expect((await describeOnly()).habitualViews).toEqual({
      median: 300,
      lowest: 100,
      highest: 500,
      measuredVideos: 5,
    })
  })

  it.each([InstagramTopicOrigin.HASHTAG, InstagramTopicOrigin.TAGGED])(
    'compares with the normal a video found by %s',
    async (origin) => {
      saveCreator()
      saveTab(OLD_VIEWS)
      const code = saveTabVideo(600)
      savePost({ code, facts: facts({ publicPageViews: null }) }, [{ origin }])

      expect((await describeOnly()).videos).toEqual([{ code, timesNormal: 2, reason: null }])
    },
  )

  it('does not compare a video chosen from the video tab', async () => {
    saveCreator()
    const [first] = saveTab([600, ...OLD_VIEWS])
    savePost({ code: first.code })

    expect((await describeOnly()).videos).toEqual([
      { code: first.code, timesNormal: null, reason: 'chosen-from-video-tab' },
    ])
  })

  it.each([InstagramTopicOrigin.VIDEO_TAB, InstagramTopicOrigin.WEB_SEARCH])(
    'does not compare a video found only by %s',
    async (origin) => {
      saveCreator()
      saveTab(OLD_VIEWS)
      const post = savePost({}, [{ origin }])

      expect((await describeOnly()).videos).toEqual([
        { code: post.code, timesNormal: null, reason: 'not-found-by-hashtag-or-tagged' },
      ])
    },
  )

  it('gives no result to a video published less than 7 days before the tab was read', async () => {
    saveCreator()
    saveTab(OLD_VIEWS)
    const code = saveTabVideo(10, { publishedAt: '2026-12-24T12:00:00Z' })
    savePost({ code, facts: facts({ publicPageViews: null }) })
    sessionRepository.links.push(
      ...[20, 30, 40].map((views, index) =>
        makeInstagramLink({
          collectionId: collection.id,
          origin: InstagramLinkOrigin.VIDEO_TAB,
          source: HANDLE,
          code: nextCode('2026-12-25T12:00:00Z'),
          position: index + 7,
          videoTabViews: views,
          readAt: TAB_READ_AT,
        }),
      ),
    )

    expect((await describeOnly()).videos).toEqual([
      { code, timesNormal: null, reason: 'recent' },
    ])
  })

  it('gives no result to a pinned video', async () => {
    saveCreator()
    saveTab(OLD_VIEWS)
    const code = saveTabVideo(600)
    saveTabVideo(100, { position: 7, publishedAt: '2025-02-01T12:00:00Z' })
    savePost({ code, facts: facts({ publicPageViews: null }) })

    expect((await describeOnly()).videos).toEqual([
      { code, timesNormal: null, reason: 'pinned' },
    ])
  })

  it('leaves recent, pinned and other accounts videos out of the habitual views', async () => {
    saveCreator()
    saveTabVideo(9_000, { position: 1, publishedAt: '2024-01-01T12:00:00Z' })
    saveTabVideo(8_000, { position: 2, publishedAt: '2026-12-25T12:00:00Z' })
    const joint = saveTabVideo(7_000, { position: 3, publishedAt: '2026-11-01T12:00:00Z' })
    saveTab(OLD_VIEWS)
    sessionRepository.links.slice(-5).forEach((link) => {
      link.position += 3
    })
    savePost({ code: joint, account: 'someone-else' })

    expect((await describeOnly()).habitualViews).toEqual({
      median: 300,
      lowest: 100,
      highest: 500,
      measuredVideos: 5,
    })
  })

  it('takes as result of a creator the median of its videos', async () => {
    const [first, ...others] = saveMeasuredCreators(5)
    others.forEach(({ handle }) => savePost({ account: handle }))
    ;[30, 600, 900].forEach((views, index) => {
      const code = saveTabVideo(views, {
        handle: first.handle,
        position: index + 6,
        publishedAt: `2025-01-0${3 - index}T12:00:00Z`,
      })
      savePost({ account: first.handle, code, facts: facts({ publicPageViews: null }) })
    })

    expect(await summarizeEnglish()).toMatchObject({
      withResult: 1,
      aboveNormal: 1,
      belowNormal: 0,
    })
  })

  it('compares in the video of a creator a code chosen from the tab of another', async () => {
    saveCreator()
    const code = saveTabVideo(9_000, {
      handle: 'another-creator',
      position: 1,
      publishedAt: '2026-10-01T12:00:00Z',
    })
    savePost({ code, facts: facts({ publicPageViews: null }) })

    expect((await describeOnly()).videos).toEqual([
      { code, timesNormal: null, reason: 'video-tab-not-read' },
    ])
  })

  it('does not count the origin of a topic that was not confirmed', async () => {
    saveCreator()
    saveTab(OLD_VIEWS)
    const post = savePost({}, [
      { origin: InstagramTopicOrigin.WEB_SEARCH },
      {
        topic: InstagramTopic.TRANSCRIPTION,
        origin: InstagramTopicOrigin.HASHTAG,
        confirmed: false,
      },
    ])

    expect((await describeOnly()).videos).toEqual([
      { code: post.code, timesNormal: null, reason: 'not-found-by-hashtag-or-tagged' },
    ])
  })

  it.each([
    'ai-meeting-notes',
    'minutes-and-summary',
    'transcription',
    'meeting-tool-comparison',
    'ai-recorders',
    'recording-privacy',
  ] as InstagramTopic[])('takes a video about %s as of the category', async (topic) => {
    saveCreator()
    const post = savePost({}, [{ topic }])

    const creator = await describeOnly()

    expect(creator.videos.map(({ code }) => code)).toEqual([post.code])
    expect(creator.isInLibrary).toBe(true)
  })

  it.each([InstagramFormat.PHOTO, InstagramFormat.CAROUSEL])(
    'keeps a %s out of the videos and of the library, but not out of the cited tools',
    async (format) => {
      saveCreator()
      savePost({ format, facts: facts({ mentionedBrands: ['Fathom'] }) })

      const creator = await describeOnly()

      expect(creator).toMatchObject({ videos: [], isInLibrary: false, citedTools: ['Fathom'] })
      expect((await summarizeEnglish())?.total).toBe(0)
    },
  )

  it('does not list the account of a competitor saved as a creator before', async () => {
    saveCreator()
    savePost()
    sessionRepository.profiles.push(
      makeInstagramProfile({
        collectionId: collection.id,
        handle: '@NoteTaker',
        competitorId: createID(),
      }),
    )

    const listing = await execute()

    expect(listing.creators).toEqual([])
    expect(listing.summary.map(({ total }) => total)).toEqual([0, 0, 0])
  })

  it('keeps the habitual views unmeasured with fewer than 5 videos', async () => {
    saveCreator()
    saveTab([100, 200, 300, 400, null])

    const creator = await describeOnly()

    expect(creator.habitualViews).toBeNull()
    expect(creator.notMeasured.habitualViews).toBe('fewer-than-5-other-videos')
  })

  it('says the video tab was not read', async () => {
    saveCreator({ notMeasured: { audience: 'not on the page' } })

    const creator = await describeOnly()

    expect(creator.habitualViews).toBeNull()
    expect(creator.lastVideo).toBeNull()
    expect(creator.notMeasured).toEqual({
      audience: 'not on the page',
      habitualViews: 'video-tab-not-read',
      lastVideo: 'video-tab-not-read',
      citedTools: 'no-library-posts',
    })
  })

  it('brings the newest video of the tab and when it was read', async () => {
    saveCreator()
    const [newest] = saveTab(OLD_VIEWS)

    expect((await describeOnly()).lastVideo).toEqual({
      publishedAt: new Date('2026-10-20T12:00:00Z'),
      tabReadAt: newest.readAt,
    })
  })

  it('joins the tools cited in the library posts, in order and without repeating', async () => {
    saveCreator()
    savePost({ facts: facts({ mentionedBrands: ['Otter', 'Fathom'] }) }, [
      { topic: InstagramTopic.SALES },
    ])
    savePost({ facts: facts({ mentionedBrands: ['Fathom'] }) })
    savePost({ facts: facts({ mentionedBrands: ['Unconfirmed'] }) }, [{ confirmed: false }])

    expect((await describeOnly()).citedTools).toEqual(['Fathom', 'Otter'])
  })

  it('says the cited tools were not measured when no library post tells them', async () => {
    saveCreator()
    savePost({ facts: facts({ mentionedBrands: null }) })

    const creator = await describeOnly()

    expect(creator.citedTools).toEqual([])
    expect(creator.notMeasured.citedTools).toBe('mentioned-brands-not-measured')
  })

  it('leaves a topic out of the category out of the videos and of the library', async () => {
    saveCreator()
    savePost({}, [{ topic: InstagramTopic.SALES }])

    const listing = await execute()

    expect(listing.creators[0]).toMatchObject({ videos: [], isInLibrary: false })
    expect(listing.summary.map(({ total }) => total)).toEqual([0, 0, 0])
  })

  it('finds the posts, the tab and the profile of a handle written in another way', async () => {
    saveCreator({ followers: null })
    saveTab(OLD_VIEWS, '@NoteTaker')
    savePost({ account: 'NoteTaker' })
    sessionRepository.profiles.push(
      makeInstagramProfile({
        collectionId: collection.id,
        handle: '@NoteTaker',
        followersReadAt: new Date('2026-12-27'),
      }),
    )

    const creator = await describeOnly()

    expect(creator.habitualViews?.measuredVideos).toBe(5)
    expect(creator.videos).toHaveLength(1)
    expect(creator.followers?.origin).toBe('profile')
  })

  it.each([
    { newest: 'delivery', deliveredAt: '2026-12-27', profileAt: '2026-12-26', value: 1 },
    { newest: 'profile', deliveredAt: '2026-12-25', profileAt: '2026-12-27', value: 2 },
    { newest: 'post', deliveredAt: '2026-12-24', profileAt: '2026-12-25', value: 3 },
  ])(
    'takes the followers from the newest reading, the $newest',
    async ({ newest, deliveredAt, profileAt, value }) => {
      const delivered = makeInstagramCreator().followers
      saveCreator({
        followers: delivered && { ...delivered, value: 1, readAt: new Date(deliveredAt) },
      })
      sessionRepository.profiles.push(
        makeInstagramProfile({
          collectionId: collection.id,
          handle: HANDLE,
          followers: 2,
          followersReadAt: new Date(profileAt),
        }),
      )
      savePost({
        facts: facts({ followers: 3 }),
        followersReadAt: new Date('2026-12-26T12:00:00Z'),
      })

      expect((await describeOnly()).followers).toMatchObject({ value, origin: newest })
    },
  )

  it('drops the reason for the followers when another reading brought them', async () => {
    saveCreator({ followers: null, notMeasured: { followers: 'not published' } })
    const post = savePost()

    const creator = await describeOnly()

    expect(creator.followers).toMatchObject({ origin: 'post', sourceUrl: post.link })
    expect(creator.notMeasured).not.toHaveProperty('followers')
  })

  it('keeps the reason for the followers when no reading brought them', async () => {
    saveCreator({ followers: null, notMeasured: { followers: 'not published' } })

    const creator = await describeOnly()

    expect(creator.followers).toBeNull()
    expect(creator.notMeasured.followers).toBe('not published')
  })

  it('summarizes each language apart, in the order of the languages', async () => {
    const languages = [
      InstagramLanguage.OTHER,
      InstagramLanguage.ENGLISH,
      InstagramLanguage.PORTUGUESE,
    ]
    languages.forEach((language) => {
      saveCreator({ handle: language, language })
      savePost({ account: language })
    })

    expect((await execute()).summary.map(({ language, total }) => [language, total])).toEqual([
      ['pt', 1],
      ['en', 1],
      ['other', 1],
    ])
  })

  it('leaves a creator known only by a list out of the summary', async () => {
    saveCreator()
    saveCreator({ handle: 'listed-only' })
    savePost()

    expect((await summarizeEnglish())?.total).toBe(1)
  })

  it('counts the creators but gives no number with 4 measured', async () => {
    saveMeasuredCreators(4).forEach(({ handle }) => savePost({ account: handle }))

    expect(await summarizeEnglish()).toEqual({
      language: 'en',
      total: 4,
      measured: 4,
      medianViews: null,
      aboveNormal: null,
      belowNormal: null,
      withoutResult: null,
      withResult: 0,
      medianTimesNormal: null,
      connectionsMeasured: 3,
      withConnection: 3,
    })
  })

  it('gives the numbers of a language with 5 measured creators', async () => {
    const [above, below, equal, ...others] = saveMeasuredCreators(5)
    saveResult(600, above.handle)
    saveResult(300, below.handle)
    saveResult(900, equal.handle)
    others.forEach(({ handle }) => savePost({ account: handle }, [{ origin: InstagramTopicOrigin.WEB_SEARCH }]))

    expect(await summarizeEnglish()).toEqual({
      language: 'en',
      total: 5,
      measured: 5,
      medianViews: 900,
      aboveNormal: 1,
      belowNormal: 1,
      withoutResult: 2,
      withResult: 3,
      medianTimesNormal: null,
      connectionsMeasured: 4,
      withConnection: 4,
    })
  })

  it('keeps the numbers out with 6 creators and 4 of them measured', async () => {
    saveMeasuredCreators(4).forEach(({ handle }) => savePost({ account: handle }))
    ;['unmeasured-a', 'unmeasured-b'].forEach((handle) => {
      saveCreator({ handle })
      savePost({ account: handle })
    })

    expect(await summarizeEnglish()).toMatchObject({
      total: 6,
      measured: 4,
      medianViews: null,
      aboveNormal: null,
      belowNormal: null,
      withoutResult: null,
    })
  })

  it('counts without result the creator that is not measured', async () => {
    saveMeasuredCreators(5).forEach(({ handle }) => saveResult(600, handle))
    saveCreator({ handle: 'unmeasured', connections: [] })
    savePost({ account: 'unmeasured' })

    expect(await summarizeEnglish()).toMatchObject({
      total: 6,
      measured: 5,
      withoutResult: 1,
      withResult: 5,
      connectionsMeasured: 5,
      withConnection: 4,
    })
  })

  it('gives the typical result of the video about the tool with 5 results', async () => {
    const creators = saveMeasuredCreators(5)
    creators.forEach(({ handle }, index) => saveResult(300 * (index + 1) * (index + 1), handle))

    expect(await summarizeEnglish()).toMatchObject({ withResult: 5, medianTimesNormal: 3 })
  })

  it('gives the typical result of the video about the tool from the fifth result on', async () => {
    const creators = saveMeasuredCreators(5)
    const saveResultOf = ({ handle }: { handle: string }, index: number) =>
      saveResult(300 * (index + 1) * (index + 1), handle)
    creators.slice(0, 4).forEach(saveResultOf)

    expect(await summarizeEnglish()).toMatchObject({ withResult: 4, medianTimesNormal: null })

    saveResultOf(creators[4]!, 4)

    expect(await summarizeEnglish()).toMatchObject({ withResult: 5, medianTimesNormal: 3 })
  })

  it('does not count an empty list of connections as a connection', async () => {
    saveCreator({ connections: [] })
    savePost()

    expect(await summarizeEnglish()).toMatchObject({ connectionsMeasured: 1, withConnection: 0 })
  })

  it('says the connections were not measured instead of counting none', async () => {
    saveMeasuredCreators(5).forEach(({ handle }) => savePost({ account: handle }))
    creatorRepository.creators.forEach((creator) => {
      creator.connections = null
    })

    expect(await summarizeEnglish()).toMatchObject({
      measured: 5,
      connectionsMeasured: 0,
      withConnection: null,
    })
  })
})
