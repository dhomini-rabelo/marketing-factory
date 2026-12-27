import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createID } from '@domain/base'
import {
  InstagramAccountType,
  InstagramCollection,
  InstagramFormat,
  InstagramLanguage,
  InstagramOpenedBy,
  InstagramPost,
  InstagramPostState,
  InstagramPostTopic,
  InstagramPublishedAtSource,
  InstagramTone,
  InstagramTopic,
  InstagramTopicOrigin,
  InstagramVideoKind,
  InstagramWhoAppears,
  InstagramSpeechOrText,
  InstagramProductMoment,
  InstagramEndingType,
} from '@domain/competitor-analysis'
import { Project, ProjectPhase, ProjectPlatform } from '@domain/projects'
import { createTempDatabase, TempDatabase } from '@infra/db/__tests__/temp-database'
import { SqliteInstagramCollectionRepository } from '@infra/db/repos/instagram-collection/repo'
import { SqliteInstagramPostRepository } from '@infra/db/repos/instagram-post/repo'
import { SqliteProjectRepository } from '@infra/db/repos/project/repo'

describe('SqliteInstagramPostRepository', () => {
  let temp: TempDatabase
  let sut: SqliteInstagramPostRepository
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

    return new SqliteInstagramCollectionRepository(temp.database).createCollection(
      InstagramCollection.create({
        projectId: project.id,
        startedAt: new Date('2026-12-23'),
        stepOneStartedAt: null,
        openedBy: InstagramOpenedBy.GROK_LOGIN_READING,
        createdAt: new Date('2026-12-23T10:00:00.000Z'),
      }),
    )
  }

  const buildPost = (code: string, overrides: Partial<InstagramPost> = {}): InstagramPost => ({
    collectionId: collection.id,
    code,
    link: `https://www.instagram.com/reel/${code}/`,
    account: 'creator',
    accountType: InstagramAccountType.CREATOR,
    language: InstagramLanguage.PORTUGUESE,
    publishedAt: new Date('2026-11-01T12:00:00.000Z'),
    publishedAtSource: InstagramPublishedAtSource.LINK_CODE,
    format: InstagramFormat.VIDEO,
    readAt: new Date('2026-12-23T11:00:00.000Z'),
    unavailableSince: null,
    facts: {
      followers: 1200,
      publicPageViews: 3949,
      likes: 10,
      comments: null,
      durationSeconds: 31,
      firstSentence: 'First sentence',
      caption: 'Caption',
      captionHashtags: ['meetings'],
      mentionedBrands: [],
      screenText: 'Screen text',
      whatHappens: 'What happens',
      ending: 'Ending',
      speechLanguage: 'pt',
      speech: [{ startSeconds: 0, endSeconds: 2.5, text: 'Speech' }],
      asksForWordComment: false,
    },
    claudeReading: {
      openingType: 'question',
      opening: 'Opening',
      structure: 'Structure',
      whyItWorked: 'Why',
      comparedWith: null,
      tone: InstagramTone.HUMOR,
      usesHumor: true,
      videoKind: InstagramVideoKind.TALKING_HEAD,
      productMoment: InstagramProductMoment.ONLY_AT_END,
      whoAppears: InstagramWhoAppears.HANDS_ONLY,
      speechOrText: InstagramSpeechOrText.SCREEN_TEXT,
      endingType: InstagramEndingType.COMMENT,
      narrowSubjects: ['minutes in portuguese'],
    },
    followersReadAt: new Date('2026-12-23T11:00:00.000Z'),
    publicPageViewsReadAt: new Date('2026-12-24T11:00:00.000Z'),
    likesReadAt: new Date('2026-12-25T11:00:00.000Z'),
    commentsReadAt: null,
    notMeasured: {
      'facts.comments': 'hidden',
      'claudeReading.comparedWith': 'nothing to compare',
    },
    ...overrides,
  })

  const buildTopic = (
    code: string,
    overrides: Partial<InstagramPostTopic> = {},
  ): InstagramPostTopic => ({
    collectionId: collection.id,
    code,
    topic: InstagramTopic.REMOTE_WORK,
    confirmed: true,
    reason: 'Talks about remote work',
    origin: InstagramTopicOrigin.HASHTAG,
    source: 'remotework',
    ...overrides,
  })

  beforeEach(async () => {
    temp = createTempDatabase()
    sut = new SqliteInstagramPostRepository(temp.database)
    collection = await createCollection()
  })

  afterEach(() => {
    temp.dispose()
  })

  it('returns the post and its topics exactly as saved', async () => {
    const state: InstagramPostState = {
      post: buildPost('AAA', {
        unavailableSince: new Date('2026-12-26T00:00:00.000Z'),
      }),
      topics: [
        buildTopic('AAA'),
        buildTopic('AAA', { topic: InstagramTopic.SALES, confirmed: false }),
      ],
    }

    await sut.savePost(state)

    await expect(sut.findPost({ collectionId: collection.id, code: 'AAA' })).resolves.toStrictEqual(
      state,
    )
  })

  it('returns a post with every optional value empty', async () => {
    const state: InstagramPostState = {
      post: buildPost('AAA', {
        account: null,
        accountType: null,
        language: null,
        followersReadAt: null,
        publicPageViewsReadAt: null,
        likesReadAt: null,
      }),
      topics: [],
    }

    await sut.savePost(state)

    await expect(sut.findPost(state.post)).resolves.toStrictEqual(state)
  })

  it('replaces the stored state of the same code and keeps the order of the posts', async () => {
    await sut.savePost({ post: buildPost('AAA'), topics: [buildTopic('AAA')] })
    await sut.savePost({ post: buildPost('BBB'), topics: [buildTopic('BBB')] })
    const replacement: InstagramPostState = {
      post: buildPost('AAA', { account: 'other' }),
      topics: [buildTopic('AAA'), buildTopic('AAA', { topic: InstagramTopic.SALES })],
    }

    await sut.savePost(replacement)

    await expect(sut.listPosts(collection.id)).resolves.toStrictEqual([
      replacement,
      { post: buildPost('BBB'), topics: [buildTopic('BBB')] },
    ])
  })

  it('keeps the post and the topics unchanged when a topic cannot be saved', async () => {
    const stored = { post: buildPost('AAA'), topics: [buildTopic('AAA')] }
    await sut.savePost(stored)

    await expect(
      sut.savePost({
        post: buildPost('AAA', { account: 'other' }),
        topics: [buildTopic('AAA'), buildTopic('AAA')],
      }),
    ).rejects.toThrow()

    await expect(sut.findPost(stored.post)).resolves.toStrictEqual(stored)
  })

  it('reads a row saved without the word comment request as unmeasured', async () => {
    const post = buildPost('AAA')
    const { asksForWordComment: _asksForWordComment, ...legacyFacts } = post.facts
    await sut.savePost({
      post: { ...post, facts: legacyFacts as InstagramPost['facts'] },
      topics: [buildTopic('AAA')],
    })

    const found = await sut.findPost(post)
    const [listed] = await sut.listPosts(collection.id)

    expect(found?.post.facts.asksForWordComment).toBeNull()
    expect(listed?.post.facts.asksForWordComment).toBeNull()
  })

  it('reads a row saved without the video classification as unmeasured with its reason', async () => {
    const post = buildPost('AAA')
    const {
      tone: _tone,
      usesHumor: _usesHumor,
      videoKind: _videoKind,
      productMoment: _productMoment,
      whoAppears: _whoAppears,
      speechOrText: _speechOrText,
      endingType: _endingType,
      narrowSubjects: _narrowSubjects,
      ...legacyReading
    } = post.claudeReading
    await sut.savePost({
      post: { ...post, claudeReading: legacyReading as InstagramPost['claudeReading'] },
      topics: [buildTopic('AAA')],
    })

    const found = await sut.findPost(post)

    expect(found?.post.claudeReading).toMatchObject({
      tone: null,
      usesHumor: null,
      videoKind: null,
      productMoment: null,
      whoAppears: null,
      speechOrText: null,
      endingType: null,
      narrowSubjects: null,
    })
    expect(found?.post.notMeasured).toStrictEqual({
      ...post.notMeasured,
      'claudeReading.tone': 'não classificado nesta leitura',
      'claudeReading.usesHumor': 'não classificado nesta leitura',
      'claudeReading.videoKind': 'não classificado nesta leitura',
      'claudeReading.productMoment': 'não classificado nesta leitura',
      'claudeReading.whoAppears': 'não classificado nesta leitura',
      'claudeReading.speechOrText': 'não classificado nesta leitura',
      'claudeReading.endingType': 'não classificado nesta leitura',
      'claudeReading.narrowSubjects': 'não classificado nesta leitura',
    })
  })

  it('returns nothing for another collection or an unknown code', async () => {
    await sut.savePost({ post: buildPost('AAA'), topics: [buildTopic('AAA')] })

    await expect(sut.findPost({ collectionId: collection.id, code: 'BBB' })).resolves.toBeNull()
    await expect(sut.findPost({ collectionId: createID('other'), code: 'AAA' })).resolves.toBeNull()
    await expect(sut.listPosts(createID('other'))).resolves.toStrictEqual([])
  })
})
