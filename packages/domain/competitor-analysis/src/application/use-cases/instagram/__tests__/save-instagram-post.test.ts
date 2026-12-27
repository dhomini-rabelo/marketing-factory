import { beforeEach, describe, expect, it } from 'vitest'
import { createID } from '@domain/base'
import { makeInstagramCollection } from '@domain/competitor-analysis/application/__tests__/factories/instagram-collection'
import { makeInstagramProfile } from '@domain/competitor-analysis/application/__tests__/factories/instagram-profile'
import { makeProject } from '@domain/competitor-analysis/application/__tests__/factories/project'
import { InMemoryInstagramCollectionRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-collection'
import { InMemoryInstagramPostRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-post'
import { InMemoryInstagramSessionRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-session'
import { InMemoryProjectRepository } from '@domain/competitor-analysis/application/__tests__/repositories/project'
import { CompetitorAnalysisErrorCode } from '@domain/competitor-analysis/application/errors/competitor-analysis-error-code'
import { InstagramPartAlreadySavedError } from '@domain/competitor-analysis/application/errors/instagram-part-already-saved-error'
import type {
  InstagramPostDelivery,
  InstagramTopicDelivery,
} from '@domain/competitor-analysis/application/use-cases/instagram/save-instagram-post/instagram-post-delivery'
import { SaveInstagramPostUseCase } from '@domain/competitor-analysis/application/use-cases/instagram/save-instagram-post/save-instagram-post'
import { InstagramCollection } from '@domain/competitor-analysis/enterprise/entities/instagram-collection'
import { InstagramFormat } from '@domain/competitor-analysis/enterprise/entities/instagram-link'
import {
  InstagramAccountType,
  InstagramClaudeReading,
  InstagramEndingType,
  InstagramPostFacts,
  InstagramProductMoment,
  InstagramPublishedAtSource,
  InstagramSpeechOrText,
  InstagramTone,
  InstagramTopicOrigin,
  InstagramVideoKind,
  InstagramWhoAppears,
} from '@domain/competitor-analysis/enterprise/entities/instagram-post'
import { InstagramLanguage } from '@domain/competitor-analysis/enterprise/entities/instagram-profile'
import { InstagramTopic } from '@domain/competitor-analysis/enterprise/entities/instagram-topic'
import { FieldErrorCode, FieldsValidationError, Project } from '@domain/projects'

const FIRST_READ = '2026-12-26T15:00:00-03:00'
const LATER_READ = '2026-12-26T18:00:00-03:00'
const EARLIER_READ = '2026-12-26T12:00:00-03:00'
const CODE = 'DgFw8w-xrJD'
const POST_LINK = `https://www.instagram.com/p/${CODE}/`
const REEL_LINK = `https://www.instagram.com/reel/${CODE}/`
const ACCOUNT = 'mpaige13'
const SPEECH = [{ startSeconds: 0, endSeconds: 2.5, text: 'stop taking notes' }]

const topic = (overrides: Partial<InstagramTopicDelivery> = {}): InstagramTopicDelivery => ({
  topic: InstagramTopic.AI_MEETING_NOTES,
  confirmed: true,
  reason: 'shows the meeting notes app',
  origin: InstagramTopicOrigin.HASHTAG,
  source: 'ainotetaker',
  ...overrides,
})

const facts = (overrides: Partial<InstagramPostFacts> = {}): Partial<InstagramPostFacts> => ({
  followers: 56700,
  publicPageViews: 954000,
  likes: 54300,
  comments: 8115,
  durationSeconds: 42.1,
  firstSentence: 'stop taking notes',
  caption: 'meeting notes',
  captionHashtags: ['ainotetaker'],
  mentionedBrands: [],
  screenText: 'never take notes again',
  whatHappens: 'she records a meeting',
  ending: 'asks to comment',
  speechLanguage: 'en',
  speech: SPEECH,
  asksForWordComment: true,
  ...overrides,
})

const claudeReading = (
  overrides: Partial<InstagramClaudeReading> = {},
): Partial<InstagramClaudeReading> => ({
  openingType: 'command',
  opening: 'tells the viewer to stop',
  structure: 'problem and demonstration',
  whyItWorked: 'common pain',
  comparedWith: 'twice the usual views',
  tone: InstagramTone.HUMOR,
  usesHumor: true,
  videoKind: InstagramVideoKind.SKIT,
  productMoment: InstagramProductMoment.BEFORE_END,
  whoAppears: InstagramWhoAppears.ONE_PERSON,
  speechOrText: InstagramSpeechOrText.SPEECH_AND_TEXT,
  endingType: InstagramEndingType.COMMENT,
  narrowSubjects: ['notes for sales calls'],
  ...overrides,
})

const delivery = (overrides: Partial<InstagramPostDelivery> = {}): InstagramPostDelivery => ({
  link: POST_LINK,
  readAt: FIRST_READ,
  account: ACCOUNT,
  accountType: InstagramAccountType.CREATOR,
  language: InstagramLanguage.ENGLISH,
  publishedAt: '2026-11-24',
  publishedAtSource: InstagramPublishedAtSource.LINK_CODE,
  format: InstagramFormat.VIDEO,
  topics: [topic()],
  facts: facts(),
  claudeReading: claudeReading(),
  ...overrides,
})

const completion = (overrides: Partial<InstagramPostDelivery> = {}): InstagramPostDelivery => ({
  link: POST_LINK,
  readAt: LATER_READ,
  publishedAt: '2026-11-24',
  publishedAtSource: InstagramPublishedAtSource.LINK_CODE,
  format: InstagramFormat.VIDEO,
  ...overrides,
})

describe('SaveInstagramPostUseCase', () => {
  let projectRepository: InMemoryProjectRepository
  let collectionRepository: InMemoryInstagramCollectionRepository
  let sessionRepository: InMemoryInstagramSessionRepository
  let postRepository: InMemoryInstagramPostRepository
  let project: Project
  let collection: InstagramCollection
  let sut: SaveInstagramPostUseCase

  const save = (postDelivery: InstagramPostDelivery) =>
    sut.execute({
      projectId: project.id.toValue(),
      collectionId: 'latest',
      code: CODE,
      delivery: postDelivery,
    })

  const registerCompetitorAccount = () => {
    sessionRepository.profiles = [
      makeInstagramProfile({
        collectionId: collection.id,
        handle: ACCOUNT,
        competitorId: createID(),
      }),
    ]
  }

  const refusal = (postDelivery: InstagramPostDelivery) =>
    save(postDelivery).catch((caught: unknown) => caught)

  const refusedIssues = async (postDelivery: InstagramPostDelivery) => {
    const error = await refusal(postDelivery)

    if (!(error instanceof FieldsValidationError)) {
      throw new Error('The post was not refused by its fields')
    }

    return error.fields.map(({ field, code }) => ({ field, code }))
  }

  const conflictingFields = async (postDelivery: InstagramPostDelivery) => {
    const error = await refusal(postDelivery)

    if (!(error instanceof InstagramPartAlreadySavedError)) {
      throw new Error('The post was not refused by a conflict')
    }

    return error.fields
  }

  beforeEach(() => {
    projectRepository = new InMemoryProjectRepository()
    collectionRepository = new InMemoryInstagramCollectionRepository()
    sessionRepository = new InMemoryInstagramSessionRepository(collectionRepository)
    postRepository = new InMemoryInstagramPostRepository()
    project = makeProject()
    projectRepository.items.push(project)
    collection = makeInstagramCollection({ projectId: project.id })
    collectionRepository.collections = [collection]
    sut = new SaveInstagramPostUseCase({
      project: projectRepository,
      instagramCollection: collectionRepository,
      instagramSession: sessionRepository,
      instagramPost: postRepository,
    })
  })

  it('saves a new post with its topic and dates each number that is read again', async () => {
    const { post, topics, wasCreated } = await save(delivery())

    expect(wasCreated).toBe(true)
    expect(post).toMatchObject({
      code: CODE,
      link: POST_LINK,
      followersReadAt: new Date(FIRST_READ),
      publicPageViewsReadAt: new Date(FIRST_READ),
      likesReadAt: new Date(FIRST_READ),
      commentsReadAt: new Date(FIRST_READ),
    })
    expect(topics).toEqual([{ ...topic(), collectionId: collection.id, code: CODE }])
    expect(postRepository.states).toEqual([{ post, topics }])
  })

  it('refuses an empty field without reason, naming it, and saves nothing', async () => {
    const issues = await refusedIssues(delivery({ facts: facts({ likes: null }) }))

    expect(issues).toEqual([
      { field: 'facts.likes', code: CompetitorAnalysisErrorCode.NOT_MEASURED_WITHOUT_REASON },
    ])
    expect(postRepository.states).toEqual([])
  })

  it('refuses a reason given for a field that arrived filled', async () => {
    const issues = await refusedIssues(delivery({ notMeasured: { 'facts.likes': 'hidden' } }))

    expect(issues).toEqual([
      { field: 'facts.likes', code: CompetitorAnalysisErrorCode.REASON_FOR_MEASURED_FIELD },
    ])
    expect(postRepository.states).toEqual([])
  })

  it.each(['likes', 'facts.folowers'])(
    'refuses a reason given for %s, which is not a measured field',
    async (field) => {
      const issues = await refusedIssues(delivery({ notMeasured: { [field]: 'hidden' } }))

      expect(issues).toEqual([
        { field: `notMeasured.${field}`, code: FieldErrorCode.INVALID_OPTION },
      ])
      expect(postRepository.states).toEqual([])
    },
  )

  it.each(['likes', 'facts.folowers'])(
    'refuses a reason given for %s while completing a saved post, and keeps it',
    async (field) => {
      await save(delivery())
      const stored = postRepository.states

      const issues = await refusedIssues(completion({ notMeasured: { [field]: 'hidden' } }))

      expect(issues).toEqual([
        { field: `notMeasured.${field}`, code: FieldErrorCode.INVALID_OPTION },
      ])
      expect(postRepository.states).toEqual(stored)
    },
  )

  it('keeps the speech reason of a post from another account', async () => {
    const { post } = await save(
      delivery({ facts: facts({ speech: null }), notMeasured: { 'facts.speech': 'no file' } }),
    )

    expect(post.notMeasured).toEqual({ 'facts.speech': 'no file' })
    expect(postRepository.states[0]?.post.notMeasured).toEqual({ 'facts.speech': 'no file' })
  })

  it.each([true, false])(
    'refuses the same topic twice in a delivery, the second confirmed %s',
    async (confirmed) => {
      const issues = await refusedIssues(delivery({ topics: [topic(), topic({ confirmed })] }))

      expect(issues).toEqual([
        { field: 'topics[1].topic', code: CompetitorAnalysisErrorCode.DUPLICATED_NAME },
      ])
      expect(postRepository.states).toEqual([])
    },
  )

  it.each([true, false])(
    'refuses the same topic twice while completing a saved post, the second confirmed %s',
    async (confirmed) => {
      await save(delivery())
      const stored = postRepository.states

      const issues = await refusedIssues(
        completion({ topics: [topic(), topic({ confirmed })] }),
      )

      expect(issues).toEqual([
        { field: 'topics[1].topic', code: CompetitorAnalysisErrorCode.DUPLICATED_NAME },
      ])
      expect(postRepository.states).toEqual(stored)
    },
  )

  it('saves a post without account when the reason is given', async () => {
    const { post } = await save(
      delivery({ account: null, notMeasured: { account: 'the page does not show it' } }),
    )

    expect(post.account).toBeNull()
    expect(post.notMeasured).toEqual({ account: 'the page does not show it' })
  })

  it('completes the empty fields of a saved post and drops their reasons', async () => {
    await save(
      delivery({
        facts: facts({ caption: null }),
        claudeReading: claudeReading({ opening: null }),
        notMeasured: {
          'facts.caption': 'not read yet',
          'claudeReading.opening': 'video not seen',
        },
      }),
    )

    const { post, wasCreated } = await save(
      completion({
        facts: { caption: 'meeting notes' },
        claudeReading: { opening: 'tells the viewer to stop' },
      }),
    )

    expect(wasCreated).toBe(false)
    expect(post.facts).toEqual(facts())
    expect(post.claudeReading).toEqual(claudeReading())
    expect(post.account).toBe(ACCOUNT)
    expect(post.notMeasured).toEqual({})
    expect(postRepository.states).toHaveLength(1)
  })

  it.each<[string, Partial<InstagramPostDelivery>]>([
    ['account', { account: 'another' }],
    ['publishedAt', { publishedAt: '2026-11-25' }],
    ['facts.caption', { facts: { caption: 'another caption' } }],
    ['accountType', { accountType: InstagramAccountType.BRAND }],
  ])('refuses to overwrite %s and keeps the saved post', async (field, overrides) => {
    await save(delivery())
    const stored = postRepository.states

    const fields = await conflictingFields(completion(overrides))

    expect(fields).toEqual([field])
    expect(postRepository.states).toEqual(stored)
  })

  it('completes a saved empty list of mentioned brands with the brands noted later', async () => {
    await save(delivery())

    const { post } = await save(completion({ facts: { mentionedBrands: ['Fathom'] } }))

    expect(post.facts.mentionedBrands).toEqual(['Fathom'])
    expect(post.facts.captionHashtags).toEqual(['ainotetaker'])
  })

  it.each<[string, string[]]>([
    ['another list', ['Otter']],
    ['an empty list', []],
  ])('refuses to replace saved mentioned brands with %s', async (_description, mentionedBrands) => {
    await save(delivery({ facts: facts({ mentionedBrands: ['Fathom'] }) }))
    const stored = postRepository.states

    const fields = await conflictingFields(completion({ facts: { mentionedBrands } }))

    expect(fields).toEqual(['facts.mentionedBrands'])
    expect(postRepository.states).toEqual(stored)
  })

  it('keeps refusing to fill a saved empty list of caption hashtags', async () => {
    await save(delivery({ facts: facts({ captionHashtags: [] }) }))

    const fields = await conflictingFields(
      completion({ facts: { captionHashtags: ['ainotetaker'] } }),
    )

    expect(fields).toEqual(['facts.captionHashtags'])
  })

  const newNumbers = { followers: 60000, publicPageViews: 990000, likes: 55000, comments: 8200 }

  it('replaces the numbers and their dates with a later reading', async () => {
    await save(delivery())

    const { post } = await save(completion({ facts: newNumbers }))

    expect(post.facts).toMatchObject(newNumbers)
    expect(post).toMatchObject({
      followersReadAt: new Date(LATER_READ),
      publicPageViewsReadAt: new Date(LATER_READ),
      likesReadAt: new Date(LATER_READ),
      commentsReadAt: new Date(LATER_READ),
    })
  })

  it.each([
    ['the same date', FIRST_READ],
    ['an earlier date', EARLIER_READ],
  ])('accepts different numbers read on %s without replacing them', async (_, readAt) => {
    await save(delivery())

    const { post } = await save(completion({ readAt, facts: newNumbers }))

    expect(post.facts).toMatchObject({
      followers: 56700,
      publicPageViews: 954000,
      likes: 54300,
      comments: 8115,
    })
    expect(post).toMatchObject({
      followersReadAt: new Date(FIRST_READ),
      publicPageViewsReadAt: new Date(FIRST_READ),
      likesReadAt: new Date(FIRST_READ),
      commentsReadAt: new Date(FIRST_READ),
    })
  })

  it('saves the account in lower case and without the at sign', async () => {
    registerCompetitorAccount()

    const { post } = await save(delivery({ account: `@${ACCOUNT.toUpperCase()}`, topics: [] }))

    expect(post.account).toBe(ACCOUNT)
    await expect(save(completion({ account: ACCOUNT }))).resolves.toBeDefined()
  })

  it('keeps the number and its date when a later reading comes empty', async () => {
    await save(delivery())

    const { post } = await save(
      completion({ facts: { likes: null }, notMeasured: { 'facts.likes': 'hidden' } }),
    )

    expect(post.facts.likes).toBe(54300)
    expect(post.likesReadAt).toEqual(new Date(FIRST_READ))
    expect(post.notMeasured).toEqual({})
  })

  it('dates only the views when they come new beside empty likes', async () => {
    await save(delivery())

    const { post } = await save(completion({ facts: { likes: null, publicPageViews: 990000 } }))

    expect(post.facts).toMatchObject({ likes: 54300, publicPageViews: 990000 })
    expect(post.publicPageViewsReadAt).toEqual(new Date(LATER_READ))
    expect(post.likesReadAt).toEqual(new Date(FIRST_READ))
    expect(post.followersReadAt).toEqual(new Date(FIRST_READ))
    expect(post.commentsReadAt).toEqual(new Date(FIRST_READ))
  })

  it('fills an empty number with a reading older than the saved post', async () => {
    await save(
      delivery({ facts: facts({ likes: null }), notMeasured: { 'facts.likes': 'hidden' } }),
    )

    const { post } = await save(completion({ readAt: EARLIER_READ, facts: { likes: 100 } }))

    expect(post.facts.likes).toBe(100)
    expect(post.likesReadAt).toEqual(new Date(EARLIER_READ))
    expect(post.notMeasured).toEqual({})
  })

  it('adds a second topic beside the first one', async () => {
    await save(delivery())

    const { topics } = await save(
      completion({ topics: [topic({ topic: InstagramTopic.TRANSCRIPTION })] }),
    )

    expect(topics.map((saved) => saved.topic)).toEqual([
      InstagramTopic.AI_MEETING_NOTES,
      InstagramTopic.TRANSCRIPTION,
    ])
  })

  it('keeps the first reason and source of a topic that arrives again', async () => {
    await save(delivery())

    const { topics } = await save(
      completion({ topics: [topic({ reason: 'another reason', source: 'meetingnotes' })] }),
    )

    expect(topics).toEqual([{ ...topic(), collectionId: collection.id, code: CODE }])
  })

  it('refuses a saved topic with another confirmation', async () => {
    await save(delivery())

    const fields = await conflictingFields(completion({ topics: [topic({ confirmed: false })] }))

    expect(fields).toEqual(['topics[0].confirmed'])
    expect(postRepository.states[0]?.topics[0]?.confirmed).toBe(true)
  })

  it('saves the speech of a post from a competitor account', async () => {
    registerCompetitorAccount()

    const { post } = await save(delivery())

    expect(post.facts.speech).toEqual(SPEECH)
  })

  it('saves the speech of a post from another account', async () => {
    const { post } = await save(delivery())

    expect(post.facts.speech).toEqual(SPEECH)
    expect(postRepository.states[0]?.post.facts.speech).toEqual(SPEECH)
  })

  it.each(['a competitor account', 'another account'])(
    'asks %s why the speech is empty',
    async (owner) => {
      if (owner === 'a competitor account') {
        registerCompetitorAccount()
      }

      const issues = await refusedIssues(delivery({ facts: facts({ speech: null }) }))

      expect(issues).toEqual([
        { field: 'facts.speech', code: CompetitorAnalysisErrorCode.NOT_MEASURED_WITHOUT_REASON },
      ])
      expect(postRepository.states).toEqual([])
    },
  )

  it.each([true, false])(
    'saves %s as the answer to whether the post asks for a word comment',
    async (asksForWordComment) => {
      const { post } = await save(delivery({ facts: facts({ asksForWordComment }) }))

      expect(post.facts.asksForWordComment).toBe(asksForWordComment)
      expect(postRepository.states[0]?.post.facts.asksForWordComment).toBe(asksForWordComment)
    },
  )

  it('saves an unmeasured word comment request with its reason', async () => {
    const { post } = await save(
      delivery({
        facts: facts({ asksForWordComment: null }),
        notMeasured: { 'facts.asksForWordComment': 'video not seen' },
      }),
    )

    expect(post.facts.asksForWordComment).toBeNull()
    expect(post.notMeasured).toEqual({ 'facts.asksForWordComment': 'video not seen' })
  })

  it('asks why the word comment request is empty and saves nothing', async () => {
    const issues = await refusedIssues(delivery({ facts: facts({ asksForWordComment: null }) }))

    expect(issues).toEqual([
      {
        field: 'facts.asksForWordComment',
        code: CompetitorAnalysisErrorCode.NOT_MEASURED_WITHOUT_REASON,
      },
    ])
    expect(postRepository.states).toEqual([])
  })

  it('fills an unmeasured word comment request with false and drops its reason', async () => {
    await save(
      delivery({
        facts: facts({ asksForWordComment: null }),
        notMeasured: { 'facts.asksForWordComment': 'video not seen' },
      }),
    )

    const { post } = await save(completion({ facts: { asksForWordComment: false } }))

    expect(post.facts.asksForWordComment).toBe(false)
    expect(post.notMeasured).toEqual({})
  })

  it('refuses to turn a saved false word comment request into true', async () => {
    await save(delivery({ facts: facts({ asksForWordComment: false }) }))
    const stored = postRepository.states

    const fields = await conflictingFields(completion({ facts: { asksForWordComment: true } }))

    expect(fields).toEqual(['facts.asksForWordComment'])
    expect(postRepository.states).toEqual(stored)
  })

  it('keeps a saved false word comment request when it arrives unmeasured', async () => {
    await save(delivery({ facts: facts({ asksForWordComment: false }) }))

    const { post } = await save(
      completion({
        facts: { asksForWordComment: null },
        notMeasured: { 'facts.asksForWordComment': 'video not seen' },
      }),
    )

    expect(post.facts.asksForWordComment).toBe(false)
    expect(post.notMeasured).toEqual({})
  })

  const storePostWithoutSpeechAndWordCommentReasons = async () => {
    const saved = await save(
      delivery({
        facts: facts({ likes: null, speech: null, asksForWordComment: null }),
        notMeasured: {
          'facts.likes': 'hidden',
          'facts.speech': 'video not seen',
          'facts.asksForWordComment': 'video not seen',
        },
      }),
    )

    postRepository.states = [
      {
        post: { ...saved.post, notMeasured: { 'facts.likes': 'hidden' } },
        topics: saved.topics,
      },
    ]

    return postRepository.states
  }

  it.each([
    { brought: 'neither field', arrived: {}, missing: ['speech', 'asksForWordComment'] },
    { brought: 'only the speech', arrived: { speech: SPEECH }, missing: ['asksForWordComment'] },
    {
      brought: 'only the word comment request',
      arrived: { asksForWordComment: false },
      missing: ['speech'],
    },
  ])(
    'refuses to complete an old post with $brought and leaves it as it was',
    async ({ arrived, missing }) => {
      const stored = await storePostWithoutSpeechAndWordCommentReasons()

      const issues = await refusedIssues(completion({ facts: { likes: 100, ...arrived } }))

      expect(issues).toEqual(
        missing.map((field) => ({
          field: `facts.${field}`,
          code: CompetitorAnalysisErrorCode.NOT_MEASURED_WITHOUT_REASON,
        })),
      )
      expect(postRepository.states).toEqual(stored)
    },
  )

  it.each<{
    brought: string
    arrived: Partial<InstagramPostDelivery>
    speech: InstagramPostFacts['speech']
    asksForWordComment: InstagramPostFacts['asksForWordComment']
    reasons: Record<string, string>
  }>([
    {
      brought: 'both values',
      arrived: { facts: { speech: SPEECH, asksForWordComment: false } },
      speech: SPEECH,
      asksForWordComment: false,
      reasons: { 'facts.likes': 'hidden' },
    },
    {
      brought: 'both reasons',
      arrived: {
        notMeasured: {
          'facts.speech': 'video removed',
          'facts.asksForWordComment': 'video removed',
        },
      },
      speech: null,
      asksForWordComment: null,
      reasons: {
        'facts.likes': 'hidden',
        'facts.speech': 'video removed',
        'facts.asksForWordComment': 'video removed',
      },
    },
    {
      brought: 'the speech and the reason of the word comment request',
      arrived: {
        facts: { speech: SPEECH },
        notMeasured: { 'facts.asksForWordComment': 'video removed' },
      },
      speech: SPEECH,
      asksForWordComment: null,
      reasons: { 'facts.likes': 'hidden', 'facts.asksForWordComment': 'video removed' },
    },
  ])(
    'completes an old post with $brought',
    async ({ arrived, speech, asksForWordComment, reasons }) => {
      await storePostWithoutSpeechAndWordCommentReasons()

      const { post } = await save(completion(arrived))

      expect(post.facts).toMatchObject({ speech, asksForWordComment })
      expect(post.notMeasured).toEqual(reasons)
      expect(postRepository.states[0]?.post).toEqual(post)
    },
  )

  it.each([
    'tone',
    'usesHumor',
    'videoKind',
    'productMoment',
    'whoAppears',
    'speechOrText',
    'endingType',
    'narrowSubjects',
  ] as const)(
    'asks why %s of the video is empty and saves nothing',
    async (field) => {
      const issues = await refusedIssues(
        delivery({ claudeReading: claudeReading({ [field]: null }) }),
      )

      expect(issues).toEqual([
        {
          field: `claudeReading.${field}`,
          code: CompetitorAnalysisErrorCode.NOT_MEASURED_WITHOUT_REASON,
        },
      ])
      expect(postRepository.states).toEqual([])
    },
  )

  it('completes the video classification of an older post and drops its reasons', async () => {
    const reason = 'não classificado nesta leitura'
    const unclassified: Partial<InstagramClaudeReading> = {
      tone: null,
      usesHumor: null,
      videoKind: null,
      productMoment: null,
      whoAppears: null,
      speechOrText: null,
      endingType: null,
      narrowSubjects: null,
    }
    await save(
      delivery({
        claudeReading: claudeReading(unclassified),
        notMeasured: Object.fromEntries(
          Object.keys(unclassified).map((field) => [`claudeReading.${field}`, reason]),
        ),
      }),
    )

    const { post } = await save(
      completion({
        claudeReading: {
          tone: InstagramTone.HUMOR,
          usesHumor: false,
          videoKind: InstagramVideoKind.SKIT,
          productMoment: InstagramProductMoment.BEFORE_END,
          whoAppears: InstagramWhoAppears.ONE_PERSON,
          speechOrText: InstagramSpeechOrText.SPEECH_AND_TEXT,
          endingType: InstagramEndingType.COMMENT,
          narrowSubjects: ['notes for sales calls'],
        },
      }),
    )

    expect(post.claudeReading).toEqual(claudeReading({ usesHumor: false }))
    expect(post.notMeasured).toEqual({})
  })

  it('refuses a different value for the saved comparison fields', async () => {
    await save(delivery())

    expect(
      await conflictingFields(
        completion({
          claudeReading: {
            productMoment: InstagramProductMoment.NONE,
            whoAppears: InstagramWhoAppears.NOBODY,
            speechOrText: InstagramSpeechOrText.NEITHER,
            endingType: InstagramEndingType.NO_ASK,
            narrowSubjects: ['follow up'],
          },
        }),
      ),
    ).toEqual([
      'claudeReading.productMoment',
      'claudeReading.whoAppears',
      'claudeReading.speechOrText',
      'claudeReading.endingType',
      'claudeReading.narrowSubjects',
    ])
  })

  it('keeps an opening type outside the list and completes another field of the post', async () => {
    await save(
      delivery({
        claudeReading: claudeReading({ openingType: 'problema', endingType: null }),
        notMeasured: { 'claudeReading.endingType': 'não classificado nesta leitura' },
      }),
    )

    const { post } = await save(
      completion({ claudeReading: { endingType: InstagramEndingType.FREE_TRIAL } }),
    )

    expect(post.claudeReading).toMatchObject({
      openingType: 'problema',
      endingType: InstagramEndingType.FREE_TRIAL,
    })
    expect(post.notMeasured).toEqual({})
  })

  it('normalizes the narrow subjects and keeps each one once', async () => {
    const { post } = await save(
      delivery({
        claudeReading: claudeReading({
          narrowSubjects: ['  Notes for   Sales Calls ', 'notes for sales calls', 'Follow up'],
        }),
      }),
    )

    expect(post.claudeReading.narrowSubjects).toEqual(['notes for sales calls', 'follow up'])
  })

  it('refuses a narrow subject that names a person by handle and saves nothing', async () => {
    const issues = await refusedIssues(
      delivery({
        claudeReading: claudeReading({
          narrowSubjects: ['notes for sales calls', 'dica da @fulana'],
        }),
      }),
    )

    expect(issues).toEqual([
      {
        field: 'claudeReading.narrowSubjects[1]',
        code: CompetitorAnalysisErrorCode.PERSON_HANDLE_NOT_ALLOWED,
      },
    ])
    expect(postRepository.states).toEqual([])
  })

  it('completes a saved post whose narrow subject already names a handle', async () => {
    await save(
      delivery({
        claudeReading: claudeReading({ endingType: null }),
        notMeasured: { 'claudeReading.endingType': 'não classificado nesta leitura' },
      }),
    )
    const [stored] = postRepository.states
    stored.post.claudeReading.narrowSubjects = ['dica da @fulana']

    const { post } = await save(
      completion({ claudeReading: { endingType: InstagramEndingType.FREE_TRIAL } }),
    )

    expect(post.claudeReading).toMatchObject({
      narrowSubjects: ['dica da @fulana'],
      endingType: InstagramEndingType.FREE_TRIAL,
    })
  })

  it('accepts a video with no narrow subject without asking why', async () => {
    const { post } = await save(
      delivery({ claudeReading: claudeReading({ narrowSubjects: [] }) }),
    )

    expect(post.claudeReading.narrowSubjects).toEqual([])
    expect(post.notMeasured).toEqual({})
  })

  it('accepts a post without topic only from a competitor account', async () => {
    const withoutTopic = delivery({
      topics: [],
      facts: facts({ speech: null }),
      notMeasured: { 'facts.speech': 'the video has no speech' },
    })

    const issues = await refusedIssues(withoutTopic)
    registerCompetitorAccount()
    const { post, topics } = await save(withoutTopic)

    expect(issues).toEqual([{ field: 'topics', code: FieldErrorCode.REQUIRED }])
    expect(topics).toEqual([])
    expect(post.notMeasured).toEqual({ 'facts.speech': 'the video has no speech' })
  })

  it('marks a post as unavailable without erasing what was read', async () => {
    const first = await save(delivery())

    const { post, topics } = await save(completion({ unavailableSince: LATER_READ }))
    const again = await save(completion({ unavailableSince: '2026-12-27T10:00:00-03:00' }))

    expect(post).toEqual({ ...first.post, unavailableSince: new Date(LATER_READ) })
    expect(topics).toEqual(first.topics)
    expect(again.post.unavailableSince).toEqual(new Date(LATER_READ))
  })

  it('takes the reel link of a saved post as the same post and keeps the first link', async () => {
    await save(delivery())

    const { post, wasCreated } = await save(completion({ link: REEL_LINK }))

    expect(wasCreated).toBe(false)
    expect(post.link).toBe(POST_LINK)
    expect(postRepository.states).toHaveLength(1)
  })

  it('refuses the link of another post', async () => {
    const issues = await refusedIssues(
      delivery({ link: 'https://www.instagram.com/p/Dex7_dYBDo4/' }),
    )

    expect(issues).toEqual([{ field: 'link', code: CompetitorAnalysisErrorCode.INVALID_URL }])
    expect(postRepository.states).toEqual([])
  })
})
