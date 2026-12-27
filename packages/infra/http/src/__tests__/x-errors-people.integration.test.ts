import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import type { ErrorBody } from '@infra/http/middlewares/error-handler'
import type { XRoundHttp } from '@infra/http/presenters/x-round-presenter'
import { createTestApp, TestApp } from '@infra/http/__tests__/utils/create-test-app'
import { sendJson } from '@infra/http/__tests__/utils/http-client'
import {
  approveCompetitors,
  buildXCompetitorPath,
  clearXData,
  createProject,
  openXRound,
} from '@infra/http/__tests__/utils/x-api'
import {
  REPRESENTATIVE_POST_URL,
  buildXFilledCompetitor,
  buildXSignal,
} from '@infra/http/__tests__/utils/x-document-payloads'
import { buildXPost, buildXPostUrl } from '@infra/http/__tests__/utils/x-payloads'

type Competitor = ReturnType<typeof buildXFilledCompetitor>
type Post = Competitor['posts'][number]
type Representative = Competitor['representatives'][number]
type PersonPost = Representative['posts'][number]
type Patch = Record<string, unknown>
type Refusal = [rule: string, change: (document: Competitor) => object, field: string, code: string]

const LONG_URL = `${buildXPostUrl('bruno', '960')}?q=${'a'.repeat(120)}`
const PRIVATE_HANDLE = 'zed_private'
const REPLY_TO = {
  url: buildXPostUrl('bruno', '960'),
  text: 'Does it work offline?',
  textPt: 'Funciona sem internet?',
  publishedAt: '2026-11-01',
}

function range<Item>(length: number, build: (index: number) => Item) {
  return Array.from({ length }, (_, index) => build(index))
}

function withPost(document: Competitor, patch: Patch) {
  const [first, ...rest] = document.posts

  return { ...document, posts: [{ ...first, ...patch }, ...rest] }
}

function withReplyTo(document: Competitor, patch: Patch) {
  return withPost(document, { isReply: true, replyTo: { ...REPLY_TO, ...patch } })
}

function withPosts(document: Competitor, length: number, patch: Partial<Post> | Patch) {
  const posts = range(length, (index) => ({
    ...buildXPost({
      handle: 'tldview',
      postId: String(3000 + index),
      publishedOn: '2026-11-05',
      likes: 1,
    }),
    ...patch,
  }))

  return { ...document, posts }
}

function withPerson(document: Competitor, patch: Patch) {
  return { ...document, representatives: [{ ...document.representatives[0], ...patch }] }
}

function withReading(document: Competitor, patch: Patch) {
  return withPerson(document, { reading: { ...document.representatives[0].reading, ...patch } })
}

function withPersonPost(document: Competitor, patch: Patch) {
  return withPerson(document, { posts: [{ ...document.representatives[0].posts[0], ...patch }] })
}

function withPersonalPost(document: Competitor, patch: Patch) {
  const personal = { about: 'other', text: '', textPt: null, theme: null, opening: null }

  return withPersonPost(document, { ...personal, video: null, whyItWorked: null, ...patch })
}

function buildPersonPosts(
  base: PersonPost,
  groups: { source: string; length: number; opened?: boolean }[],
  firstId = 4000,
) {
  return groups
    .flatMap(({ source, length, opened = false }) => range(length, () => ({ source, opened })))
    .map((patch, index) => ({
      ...base,
      ...patch,
      url: buildXPostUrl('raphael', String(firstId + index)),
    }))
}

function withPersonPosts(
  document: Competitor,
  groups: { source: string; length: number; opened?: boolean }[],
) {
  const posts = buildPersonPosts(document.representatives[0].posts[0], groups)
  const originalsRead = posts.filter((post) => post.source === 'recent').length
  const changed = withReading(document, { originalsRead })

  return withPerson(changed, { reading: changed.representatives[0].reading, posts })
}

function withOpenedPeoplePosts(document: Competitor) {
  const [person] = document.representatives
  const representatives = [2, 2, 2, 2, 1].map((length, index) => ({
    ...person,
    handle: `person${index}`,
    reading: { ...person.reading, originalsRead: length },
    posts: buildPersonPosts(
      person.posts[0],
      [{ source: 'recent', length, opened: true }],
      5000 + index * 10,
    ),
  }))

  return { ...document, representatives }
}

function watchedVideo(document: Competitor) {
  return (document.posts[1] as { video?: unknown }).video
}

const POST_REFUSALS: Refusal[] = [
  [
    'a reply source without isReply',
    (document) => withPost(document, { source: 'reply', isReply: false }),
    'posts[0].isReply',
    'INVALID_OPTION',
  ],
  [
    'a replied-to post on a post that is not a reply',
    (document) => withPost(document, { isReply: false, replyTo: REPLY_TO }),
    'posts[0].replyTo',
    'INVALID_OPTION',
  ],
  [
    'a replied-to url above 120',
    (document) => withReplyTo(document, { url: buildXPostUrl('bruno', '9'.repeat(100)) }),
    'posts[0].replyTo.url',
    'TOO_LONG',
  ],
  [
    'a replied-to url that is not a post',
    (document) => withReplyTo(document, { url: 'https://x.com/bruno' }),
    'posts[0].replyTo.url',
    'INVALID_POST_URL',
  ],
  [
    'a replied-to text above 280',
    (document) => withReplyTo(document, { text: 'a'.repeat(281) }),
    'posts[0].replyTo.text',
    'TOO_LONG',
  ],
  [
    'a replied-to translation above 280',
    (document) => withReplyTo(document, { textPt: 'a'.repeat(281) }),
    'posts[0].replyTo.textPt',
    'TOO_LONG',
  ],
  [
    'an invalid replied-to date',
    (document) => withReplyTo(document, { publishedAt: 'yesterday' }),
    'posts[0].replyTo.publishedAt',
    'INVALID_DATE',
  ],
  ['more than 70 posts', (document) => withPosts(document, 71, {}), 'posts', 'TOO_MANY_ITEMS'],
  [
    'more than 15 replies',
    (document) => withPosts(document, 16, { source: 'reply', isReply: true }),
    'posts',
    'TOO_MANY_ITEMS',
  ],
]

const PEOPLE_REFUSALS: Refusal[] = [
  [
    'more than 10 originals read',
    (document) => withReading(document, { originalsRead: 11 }),
    'representatives[0].reading.originalsRead',
    'INVALID_NUMBER',
  ],
  [
    'originals read different from the recent posts',
    (document) => withReading(document, { originalsRead: 2 }),
    'representatives[0].reading.originalsRead',
    'INVALID_OPTION',
  ],
  [
    'a reading that ends before it starts',
    (document) => withReading(document, { start: '2026-12-02', end: '2026-12-01' }),
    'representatives[0].reading.end',
    'INVALID_DATE',
  ],
  [
    'more than 10 recent posts of a person',
    (document) => withPersonPosts(document, [{ source: 'recent', length: 11 }]),
    'representatives[0].posts',
    'TOO_MANY_ITEMS',
  ],
  [
    'more than 6 searched posts of a person',
    (document) => withPersonPosts(document, [{ source: 'search', length: 7 }]),
    'representatives[0].posts',
    'TOO_MANY_ITEMS',
  ],
  [
    'more than 2 opened posts of a person',
    (document) => withPersonPosts(document, [{ source: 'recent', length: 3, opened: true }]),
    'representatives[0].posts',
    'TOO_MANY_ITEMS',
  ],
  [
    'more than 8 opened posts of all people',
    withOpenedPeoplePosts,
    'representatives',
    'TOO_MANY_ITEMS',
  ],
  [
    'a person text above 400',
    (document) => withPersonPost(document, { text: 'a'.repeat(401) }),
    'representatives[0].posts[0].text',
    'TOO_LONG',
  ],
  [
    'a person translation above 400',
    (document) => withPersonPost(document, { textPt: 'a'.repeat(401) }),
    'representatives[0].posts[0].textPt',
    'TOO_LONG',
  ],
  [
    'a person url above 120',
    (document) => withPersonPost(document, { url: LONG_URL }),
    'representatives[0].posts[0].url',
    'TOO_LONG',
  ],
  [
    'a person reason above 300',
    (document) => withPersonPost(document, { opened: true, whyItWorked: 'a'.repeat(301) }),
    'representatives[0].posts[0].whyItWorked',
    'TOO_LONG',
  ],
  [
    'a video on a closed person post',
    (document) => withPersonPost(document, { video: watchedVideo(document) }),
    'representatives[0].posts[0].video',
    'INVALID_OPTION',
  ],
  [
    'replies read on a closed person post',
    (document) => withPersonPost(document, { repliesRead: 1 }),
    'representatives[0].posts[0].repliesRead',
    'INVALID_OPTION',
  ],
  [
    'a text on a post about another subject',
    (document) => withPersonalPost(document, { text: 'My weekend' }),
    'representatives[0].posts[0].text',
    'INVALID_OPTION',
  ],
  ...(
    [
      ['textPt', 'Meu fim de semana'],
      ['theme', 'Meeting notes'],
      ['opening', 'demo'],
      ['whyItWorked', 'Foto da família'],
    ] as const
  ).map(
    ([key, value]): Refusal => [
      `${key} on a post about another subject`,
      (document) => withPersonalPost(document, { [key]: value }),
      `representatives[0].posts[0].${key}`,
      'INVALID_OPTION',
    ],
  ),
  [
    'a video on an opened post about another subject',
    (document) => withPersonalPost(document, { opened: true, video: watchedVideo(document) }),
    'representatives[0].posts[0].video',
    'INVALID_OPTION',
  ],
  [
    'people done without the reading of a person',
    (document) => withPerson(document, { reading: null }),
    'representatives[0].reading',
    'REQUIRED',
  ],
  [
    'people done without the source of a post',
    (document) => withPersonPost(document, { source: null }),
    'representatives[0].posts[0].source',
    'REQUIRED',
  ],
  [
    'people done without the subject of a post',
    (document) => withPersonPost(document, { about: null }),
    'representatives[0].posts[0].about',
    'REQUIRED',
  ],
  [
    'a brand reply on the signal of a person post',
    (document) => ({
      ...document,
      signals: [
        buildXSignal({
          id: 's1',
          origin: 'reply',
          sourceUrl: REPRESENTATIVE_POST_URL,
          brandReplied: true,
        }),
      ],
    }),
    'signals[0].brandReplied',
    'INVALID_OPTION',
  ],
]

describe('x people and reputation refusals and privacy', () => {
  let app: TestApp
  let round: { id: string; path: string }

  beforeAll(async () => {
    app = await createTestApp()
  })

  afterAll(async () => {
    await app.dispose()
  })

  beforeEach(async () => {
    clearXData(app)
    const projectId = await createProject(app.baseUrl)
    await approveCompetitors(app.baseUrl, projectId)
    round = await openXRound(app.baseUrl, projectId)
  })

  function send<Body = ErrorBody>(method: string, path: string, body?: unknown) {
    return sendJson<Body>({ baseUrl: app.baseUrl, method, path, body })
  }

  function putCompetitor(document: unknown) {
    return send('PUT', buildXCompetitorPath(round.path, 'tl;dv'), document)
  }

  async function readRound() {
    return (await send<XRoundHttp>('GET', round.path)).body
  }

  async function buildDocument() {
    return buildXFilledCompetitor((await readRound()).period)
  }

  it('accepts the document that every refusal starts from', async () => {
    const accepted = await putCompetitor(await buildDocument())

    expect(accepted.status).toBe(201)
  })

  it.each([...POST_REFUSALS, ...PEOPLE_REFUSALS])(
    'refuses %s and stores nothing',
    async (_rule, change, field, code) => {
      const refused = await putCompetitor(change(await buildDocument()))

      expect([refused.status, refused.body.error.code]).toEqual([400, 'VALIDATION_ERROR'])
      expect(refused.body.error.fields?.map((issue) => [issue.field, issue.code])).toContainEqual([
        field,
        code,
      ])
      expect((await readRound()).competitors).toEqual([])
    },
  )

  it('refuses more than 16 posts of a person by the total and by the source', async () => {
    const refused = await putCompetitor(
      withPersonPosts(await buildDocument(), [
        { source: 'recent', length: 10 },
        { source: 'search', length: 7 },
      ]),
    )

    expect(refused.body.error.fields?.map((issue) => [issue.field, issue.code])).toEqual([
      ['representatives[0].posts', 'TOO_MANY_ITEMS'],
      ['representatives[0].posts', 'TOO_MANY_ITEMS'],
    ])
  })

  it('never reads back the handle or the authored url of a third party', async () => {
    const document = await buildDocument()
    const privateUrl = (postId: string) => buildXPostUrl(PRIVATE_HANDLE, postId)
    const anonymousUrl = (postId: string) => `https://x.com/i/status/${postId}`
    const written = `@${PRIVATE_HANDLE} and @tldview`
    const redacted = '@… and @tldview'
    const mentionUrl = privateUrl('12')
    const [mention] = document.mentions
    const claim = { text: 'Notas automáticas', evidenceUrls: [mentionUrl] }

    const saved = await putCompetitor({
      ...withReplyTo(document, { url: privateUrl('11'), text: written, textPt: written }),
      mentions: [
        {
          ...mention,
          url: mentionUrl,
          text: written,
          textPt: written,
          speaker: { interest: 'none_declared', relation: 'customer', evidence: written },
          switch: { from: written, to: written, reason: written, status: 'switched' },
          brandResponse: {
            status: 'replied',
            by: 'person',
            date: '2026-11-03',
            url: privateUrl('13'),
            text: written,
            textPt: written,
          },
        },
      ],
      events: [
        {
          id: 'e1',
          kind: 'incident',
          date: '2026-11-02',
          title: written,
          evidenceUrls: [mentionUrl],
        },
      ],
      signals: [
        {
          ...buildXSignal({ id: 's2', origin: 'mention', sourceUrl: mentionUrl }),
          itemUrl: mentionUrl,
        },
      ],
      positioning: { promise: claim, audience: claim, proof: claim, difference: claim },
      summary: range(5, (index) => ({
        claim: `Elogio público ${index}`,
        useForUs: 'Citar o uso',
        evidenceUrls: [mentionUrl],
      })),
    })

    expect(saved.status).toBe(201)
    const read = await readRound()
    const [competitor] = read.competitors ?? []
    const anonymousClaim = { evidenceUrls: [anonymousUrl('12')] }

    expect(competitor.posts[0].replyTo).toMatchObject({
      url: anonymousUrl('11'),
      text: redacted,
      textPt: redacted,
    })
    expect(competitor.mentions[0]).toMatchObject({
      url: anonymousUrl('12'),
      text: redacted,
      textPt: redacted,
      speaker: { evidence: redacted },
      switch: { from: redacted, to: redacted, reason: redacted },
      brandResponse: { url: anonymousUrl('13'), text: redacted, textPt: redacted },
    })
    expect(competitor.events[0]).toMatchObject({ title: redacted, ...anonymousClaim })
    expect(competitor.signals[0].itemUrl).toBe(anonymousUrl('12'))
    expect(competitor.positioning).toMatchObject({
      promise: anonymousClaim,
      audience: anonymousClaim,
      proof: anonymousClaim,
      difference: anonymousClaim,
    })
    expect(competitor.summary[0]).toMatchObject(anonymousClaim)

    const indicators = await send<unknown>('GET', `${round.path}/indicators`)

    expect(indicators.status).toBe(200)
    expect(JSON.stringify([read, indicators.body])).not.toContain(PRIVATE_HANDLE)
  })
})
