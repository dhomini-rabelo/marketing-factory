import { describe, expect, it } from 'vitest'
import {
  TiktokAccountConfirmation,
  TiktokMarket,
  TiktokQueryStatus,
  TiktokTone,
  type TiktokProfile,
} from '@domain/competitor-analysis'
import { BodyPath, changeBody } from '@infra/http/__tests__/utils/change-body'
import { buildTiktokPages, buildTiktokRoundBody } from '@infra/http/__tests__/utils/tiktok-round-body'
import { parseTiktokRoundBody } from '@infra/http/routes/tiktok/parse-tiktok-round-body'
import { TiktokRoundBodyError } from '@infra/http/routes/tiktok/tiktok-round-body-error'

function listRejections(body: unknown) {
  try {
    parseTiktokRoundBody(body)
  } catch (error) {
    if (error instanceof TiktokRoundBodyError) {
      return error.fields
    }

    throw error
  }

  return []
}

function reject(path: BodyPath, value: unknown) {
  return listRejections(changeBody(path, value))
}

function buildBodyWithPages() {
  return buildTiktokRoundBody({ scriptVersion: 2 })
}

function rejectPages(path: BodyPath, value: unknown) {
  return listRejections(changeBody(path, value, buildBodyWithPages()))
}

const competitorAd = ['competitors', 'ads', 0]
const tone = [...competitorAd, 'sheet', 'tone']
const quote = ['customers', 'points', 0, 'quotes', 0]
const annotation = {
  origin: 'annotation',
  kind: 'fact',
  tool: 'Creative Center',
  queryNumber: 1,
  collectedAt: '2026-12-20',
  url: null,
  example: false,
}

describe('parseTiktokRoundBody', () => {
  it('returns the round data of a valid body', () => {
    const body = buildTiktokRoundBody()

    expect(parseTiktokRoundBody(body)).toEqual(body)
  })

  it('accepts the second script version with its pages', () => {
    const body = buildBodyWithPages()

    expect(body.tiktokPages).toBeDefined()
    expect(parseTiktokRoundBody(body)).toEqual(body)
  })

  it('accepts pages with the five lists empty', () => {
    const body = buildTiktokRoundBody({
      scriptVersion: 2,
      tiktokPages: buildTiktokPages({
        pages: [],
        profiles: [],
        posts: [],
        searches: [],
        insideVideos: [],
      }),
    })

    expect(parseTiktokRoundBody(body)).toEqual(body)
  })

  it('refuses a script version other than 2', () => {
    expect(reject(['scriptVersion'], 3)).toEqual([
      expect.objectContaining({ field: 'scriptVersion', code: 'INVALID_OPTION' }),
    ])
  })

  it('refuses a null script version as required', () => {
    expect(reject(['scriptVersion'], null)).toEqual([
      { field: 'scriptVersion', code: 'REQUIRED', message: 'scriptVersion is required' },
    ])
  })

  it.each([
    ['a missing enum', ['content', 'ads', 0, 'market'], undefined, 'content.ads[0].market'],
    ['a null text', ['collectedAt'], null, 'collectedAt'],
    ['a blank text', ['summary', 'explanation'], '  ', 'summary.explanation'],
  ])('reports %s as required', (_case, path, value, field) => {
    expect(reject(path, value)).toEqual([
      { field, code: 'REQUIRED', message: `${field} is required` },
    ])
  })

  it.each([
    ['an absent value', ['content', 'ads', 0, 'likes'], undefined, 'content.ads[0].likes'],
    ['a null value', ['content', 'ads', 0, 'likes'], null, 'content.ads[0].likes'],
    [
      'absent themes',
      ['content', 'themes', TiktokMarket.BRAZIL],
      undefined,
      'content.themes.brazil',
    ],
  ])('offers the missing shape for %s', (_case, path, value, field) => {
    expect(reject(path, value)).toEqual([
      { field, code: 'REQUIRED', message: `${field} is required, send the value or { missing }` },
    ])
  })

  it.each([
    [
      'a blank missing reason',
      ['content', 'ads', 0, 'likes'],
      { missing: '' },
      'content.ads[0].likes.missing',
    ],
    [
      'a blank hypothesis',
      [...competitorAd, 'sheet', 'theme', 'text'],
      ' ',
      'competitors.ads[0].sheet.theme.text',
    ],
    ['a blank other option', tone, { other: ' ' }, 'competitors.ads[0].sheet.tone.other'],
    ['a blank value', ['content', 'ads', 0, 'likes'], '', 'content.ads[0].likes'],
    [
      'a blank reason of an item not collected',
      ['notCollected'],
      [{ item: 'TikTok One', reason: '' }],
      'notCollected[0].reason',
    ],
    [
      'a blank quote',
      [...quote, 'statement'],
      ' ',
      'customers.points[0].quotes[0].statement',
    ],
    [
      'a query not seen without reason',
      ['queries', 0],
      { number: 1, status: TiktokQueryStatus.NOT_SEEN, reason: null },
      'queries[0].reason',
    ],
    [
      'numbers of a brand without author',
      ['competitors', 'onTikTok', 0, 'numbers'],
      '10 mil seguidores',
      'competitors.onTikTok[0].declaredBy',
    ],
    [
      'a confirmed creator without size',
      ['creators', 'real', 0, 'size'],
      null,
      'creators.real[0].size',
    ],
    [
      'a confirmed creator without evidence',
      ['creators', 'real', 0, 'evidence'],
      null,
      'creators.real[0].evidence',
    ],
    [
      'a missing origin',
      [...competitorAd, 'evidence', 'origin'],
      undefined,
      'competitors.ads[0].evidence.origin',
    ],
  ])('reports %s as required', (_case, path, value, field) => {
    expect(reject(path, value)).toEqual([
      { field, code: 'REQUIRED', message: `${field} is required` },
    ])
  })

  it.each([
    ['an ad without text on screen', [...competitorAd, 'sheet', 'onScreenText']],
    ['an ad without speech', [...competitorAd, 'opening']],
  ])('accepts %s', (_case, path) => {
    expect(reject(path, '')).toEqual([])
  })

  it.each([
    ['a quote translation', [...quote, 'translation']],
    ['the opening of a described video', ['content', 'describedVideos', 0, 'opening']],
    ['the opening of a creator video', ['creators', 'fromTool', 0, 'video', 'opening']],
    ['the translation of an opening', ['content', 'describedVideos', 0, 'openingTranslation']],
  ])('limits %s to 200 characters', (_case, path) => {
    expect(reject(path, 'a'.repeat(200))).toEqual([])
    expect(reject(path, 'a'.repeat(201))).toMatchObject([{ code: 'TOO_LONG' }])
  })

  it('accepts a creator not confirmed without evidence', () => {
    const [creator] = buildTiktokRoundBody().creators.real
    const unconfirmed = { ...creator, confirmed: false, evidence: null }

    expect(reject(['creators', 'real', 0], unconfirmed)).toEqual([])
  })

  it.each([
    ['brands seen', ['customers', 'points', 0, 'brandsSeen']],
    ['creators found in Brazil', ['creators', 'foundInBrazil']],
  ])('accepts %s only as a whole number from zero', (_case, path) => {
    expect(reject(path, 0)).toEqual([])
    expect(reject(path, -1)).toMatchObject([{ code: 'INVALID_FORMAT' }])
    expect(reject(path, 1.5)).toMatchObject([{ code: 'INVALID_FORMAT' }])
  })

  it.each([
    ['a study', ['content', 'studies', 0, 'url'], undefined],
    ['a web evidence', [...quote, 'url'], undefined],
    ['a listed page', ['web', 'pages', 0, 'url'], undefined],
    ['an annotation', [...competitorAd, 'evidence', 'url'], annotation],
  ])('accepts only http and https links in %s', (_case, path, evidence) => {
    const body = evidence ? changeBody([...competitorAd, 'evidence'], evidence) : undefined
    const rejectLink = (link: string) => listRejections(changeBody(path, link, body))

    expect(rejectLink('http://example.com/pagina')).toEqual([])
    expect(rejectLink('HTTPS://EXAMPLE.COM/pagina')).toEqual([])
    expect(rejectLink('javascript:alert(1)')).toMatchObject([{ code: 'INVALID_FORMAT' }])
    expect(rejectLink('ftp://example.com/pagina')).toMatchObject([{ code: 'INVALID_FORMAT' }])
    expect(rejectLink(`https://example.com/${'a'.repeat(500)}`)).toMatchObject([
      { code: 'TOO_LONG' },
    ])
  })

  it('accepts a reading at the word limit', () => {
    const reading = { suggests: 'um '.repeat(300), cannotConclude: 'dois '.repeat(100) }

    expect(reject(['content', 'readings', TiktokMarket.BRAZIL], reading)).toEqual([])
  })

  it('reports an empty list that needs an item as required', () => {
    const suggestion = {
      title: 'Teste',
      formatTitle: 'Formato',
      format: 'Vídeo',
      theme: 'Ata',
      tone: TiktokTone.INFORMAL,
      openingExample: 'Ainda anotando?',
      inspiredByIds: [],
      publications: 3,
      metric: 'Retenção',
      unknown: 'Alcance',
      from: { type: 'gap', id: 'gap-1' },
      accountHistory: null,
      evidence: { origin: 'example', statement: 'Exemplo' },
    }

    expect(reject(['opportunities', 'tests'], [suggestion])).toMatchObject([
      { field: 'opportunities.tests[0].inspiredByIds', code: 'REQUIRED' },
    ])
  })

  it('reports the limit of a long text', () => {
    expect(reject([...competitorAd, 'opening'], 'a'.repeat(201))).toEqual([
      {
        field: 'competitors.ads[0].opening',
        code: 'TOO_LONG',
        message: 'competitors.ads[0].opening must have at most 200 characters',
      },
    ])
  })

  it('reports the word limit of a reading', () => {
    const reading = { suggests: 'um '.repeat(300), cannotConclude: 'dois '.repeat(101) }

    expect(reject(['content', 'readings', TiktokMarket.BRAZIL], reading)).toEqual([
      {
        field: 'content.readings.brazil',
        code: 'TOO_LONG',
        message: 'content.readings.brazil must have at most 400 words',
      },
    ])
  })

  it('reports a list above its size', () => {
    expect(reject(['opportunities', 'formats'], [{}, {}, {}, {}])).toContainEqual({
      field: 'opportunities.formats',
      code: 'TOO_MANY',
      message: 'opportunities.formats must have at most 3 items',
    })
  })

  it.each([
    ['summary.conclusions', ['summary', 'conclusions'], 7],
    ['opportunities.gaps', ['opportunities', 'gaps'], 5],
  ])('accepts %s up to its size and refuses the next item', (field, path, limit) => {
    const [chapter, list] = path as ['summary', 'conclusions']
    const [item] = buildTiktokRoundBody()[chapter][list]

    expect(reject(path, Array(limit).fill(item))).toEqual([])
    expect(reject(path, Array(limit + 1).fill(item))).toEqual([
      { field, code: 'TOO_MANY', message: `${field} must have at most ${limit} items` },
    ])
  })

  it('accepts the first and the last query of the round as the source of an annotation', () => {
    expect(reject([...competitorAd, 'evidence'], { ...annotation, queryNumber: 1 })).toEqual([])
    expect(reject([...competitorAd, 'evidence'], { ...annotation, queryNumber: 33 })).toEqual([])
  })

  it('lists the options of an enum', () => {
    const [rejection] = reject(['queries', 0, 'status'], 'skipped')

    expect(rejection).toEqual({
      field: 'queries[0].status',
      code: 'INVALID_OPTION',
      message: 'queries[0].status must be one of: done, notSeen',
    })
  })

  it('lists the options of a discriminator', () => {
    expect(reject([...competitorAd, 'evidence', 'origin'], 'rumor')).toEqual([
      {
        field: 'competitors.ads[0].evidence.origin',
        code: 'INVALID_OPTION',
        message: 'competitors.ads[0].evidence.origin must be one of: web, annotation, example',
      },
    ])
  })

  it('offers the other option of a listed value', () => {
    const [rejection] = reject(tone, 'sarcástico')

    expect(rejection.code).toBe('INVALID_OPTION')
    expect(rejection.message).toContain(TiktokTone.INFORMAL)
    expect(rejection.message).toContain('{ other }')
  })

  it('follows the union option that matches the shape of the value', () => {
    expect(reject(tone, { other: 7 })).toMatchObject([
      { field: 'competitors.ads[0].sheet.tone.other', code: 'INVALID_FORMAT' },
    ])
    expect(reject(tone, { other: 'seco', email: 'a@b.co' })).toMatchObject([
      { field: 'competitors.ads[0].sheet.tone.email', code: 'FORBIDDEN_FIELD' },
    ])
  })

  it.each([
    ['a wrong type', ['customers', 'vocabulary'], 'texto', 'must be of type array'],
    ['a wrong value', ['content', 'ads', 0, 'likes'], 7, 'must be of type string or { missing }'],
    [
      'wrong themes',
      ['content', 'themes', TiktokMarket.BRAZIL],
      7,
      'must be of type array or { missing }',
    ],
    ['a broken link', [...quote, 'url'], 'example', 'must be a valid link'],
    ['a date out of shape', ['collectedAt'], '01/12/2026', 'must be a date in YYYY-MM-DD'],
    ['an impossible date', ['collectedAt'], '2026-02-30', 'must be a real date in YYYY-MM-DD'],
    ['a number below the range', ['queries', 0, 'number'], 0, 'must be at least 1'],
    ['a wrong missing reason', ['content', 'ads', 0, 'likes'], { missing: 5 }, 'must be of type string'],
    ['no publication', ['opportunities', 'tests', 0, 'publications'], 0, 'must be at least 1'],
    [
      'an annotation of query zero',
      [...competitorAd, 'evidence'],
      { ...annotation, queryNumber: 0 },
      'must be at least 1',
    ],
    [
      'an annotation of half a query',
      [...competitorAd, 'evidence'],
      { ...annotation, queryNumber: 1.5 },
      'must be of type int',
    ],
  ])('reports %s as an invalid format', (_case, path, value, problem) => {
    const rejections = reject(path, value)

    expect(rejections).toHaveLength(1)
    expect(rejections[0].code).toBe('INVALID_FORMAT')
    expect(rejections[0].message).toBe(`${rejections[0].field} ${problem}`)
  })

  it.each([
    ['contact data', ['competitors', 'onTikTok', 0, 'Email'], 'FORBIDDEN_FIELD'],
    ['a customer name', [...quote, 'name'], 'FORBIDDEN_FIELD'],
    ['an accented key', ['competitors', 'onTikTok', 0, 'Gênero'], 'FORBIDDEN_FIELD'],
    ['a hyphenated key', ['competitors', 'onTikTok', 0, 'e-mail'], 'FORBIDDEN_FIELD'],
    ['a hyphenated customer identity', [...quote, 'profile-url'], 'FORBIDDEN_FIELD'],
    ['an accented key without personal data', ['duração'], 'UNKNOWN_FIELD'],
    ['a name outside customers', ['content', 'ads', 0, 'name'], 'UNKNOWN_FIELD'],
    ['any other field', ['extra'], 'UNKNOWN_FIELD'],
  ])('reports %s as a field to remove', (_case, path, code) => {
    expect(reject(path, 'valor')).toMatchObject([{ code }])
  })

  it('asks to tell the user about a removed field', () => {
    expect(reject([...quote, 'profileUrl'], 'https://example.com/ana')).toEqual([
      {
        field: 'customers.points[0].quotes[0].profileUrl',
        code: 'FORBIDDEN_FIELD',
        message:
          'customers.points[0].quotes[0].profileUrl must not be stored, remove it and tell the user what was removed',
      },
    ])
  })

  it('returns every error together and each field and code once', () => {
    const body = changeBody(['collectedAt'], 'ontem', changeBody(['extra'], true))

    expect(listRejections(body)).toMatchObject([
      { field: 'collectedAt', code: 'INVALID_FORMAT' },
      { field: 'extra', code: 'UNKNOWN_FIELD' },
    ])
    expect(listRejections(body)).toHaveLength(2)
  })

  it('reports a body that is not an object', () => {
    expect(listRejections(undefined)).toEqual([
      { field: 'body', code: 'REQUIRED', message: 'body is required' },
    ])
  })
})

const page = ['tiktokPages', 'pages', 0]
const profile = ['tiktokPages', 'profiles', 0]
const post = ['tiktokPages', 'posts', 0]
const insideVideo = ['tiktokPages', 'insideVideos', 0]
const fullLinkProblem =
  'must be the full link of the video, such as https://www.tiktok.com/@account/video/7720299344687205655, open the short link and copy the address'

function withProfile(overrides: Partial<TiktokProfile>) {
  const profileRecord = { ...buildTiktokPages().profiles[0], ...overrides }

  return rejectPages(profile, profileRecord)
}

const notFound = {
  account: undefined,
  followers: undefined,
  proofUrl: undefined,
  confirmation: TiktokAccountConfirmation.NOT_FOUND,
  searchedIn: ['site oficial'],
}

describe('parseTiktokRoundBody with the TikTok pages', () => {
  it.each([
    ['a brand not found', notFound],
    ['an unconfirmed account', { confirmation: TiktokAccountConfirmation.UNCONFIRMED, proofUrl: undefined }],
    ['a creator', { owner: { creator: true as const }, confirmation: undefined, proofUrl: undefined }],
  ])('accepts %s', (_case, overrides) => {
    expect(withProfile(overrides)).toEqual([])
  })

  it('accepts pasted links without a file name', () => {
    const pastedLinks = { item: 1, source: 'pasted-links', readAt: '2026-12-24T00:10:00Z' }

    expect(rejectPages(page, pastedLinks)).toEqual([])
  })

  it.each([
    ['a file page without its name', [...page, 'fileName'], undefined, 'tiktokPages.pages[0].fileName'],
    ['a brand without confirmation', [...profile, 'confirmation'], undefined, 'tiktokPages.profiles[0].confirmation'],
    ['a confirmed account without proof', [...profile, 'proofUrl'], undefined, 'tiktokPages.profiles[0].proofUrl'],
    ['a found brand without account', [...profile, 'account'], undefined, 'tiktokPages.profiles[0].account'],
    ['an account without followers', [...profile, 'followers'], undefined, 'tiktokPages.profiles[0].followers'],
    ['views without the item read', [...post, 'viewsItem'], undefined, 'tiktokPages.posts[0].viewsItem'],
  ])('requires the field of %s', (_case, path, value, field) => {
    expect(rejectPages(path, value)).toContainEqual({
      field,
      code: 'REQUIRED',
      message: `${field} is required`,
    })
  })

  it.each([
    ['absent', undefined],
    ['empty', []],
  ])('requires where a brand not found was searched when the list is %s', (_case, searchedIn) => {
    expect(withProfile({ ...notFound, searchedIn })).toEqual([
      expect.objectContaining({ field: 'tiktokPages.profiles[0].searchedIn', code: 'REQUIRED' }),
    ])
  })

  it('accepts views that are missing without the item read', () => {
    const postRecord = {
      ...buildTiktokPages().posts[0],
      views: { missing: 'not shown' },
      viewsItem: undefined,
    }

    expect(rejectPages(post, postRecord)).toEqual([])
  })

  it.each([
    [
      'a file name on pasted links',
      () => rejectPages([...page, 'source'], 'pasted-links'),
      'tiktokPages.pages[0].fileName',
    ],
    [
      'a confirmation on a creator',
      () => withProfile({ owner: { creator: true }, proofUrl: undefined, confirmation: TiktokAccountConfirmation.UNCONFIRMED }),
      'tiktokPages.profiles[0].confirmation',
    ],
    [
      'a proof without a confirmed account',
      () => withProfile({ confirmation: TiktokAccountConfirmation.UNCONFIRMED }),
      'tiktokPages.profiles[0].proofUrl',
    ],
    [
      'where it was searched on a found account',
      () => withProfile({ searchedIn: ['site oficial'] }),
      'tiktokPages.profiles[0].searchedIn',
    ],
  ])('refuses %s', (_case, listPageRejections, field) => {
    expect(listPageRejections()).toEqual([
      { field, code: 'INVALID_FORMAT', message: `${field} must be left out in this item` },
    ])
  })

  it.each(['2026-12-24', '2026-12-24T00:10:00'])('refuses the reading time %s', (readAt) => {
    expect(rejectPages([...page, 'readAt'], readAt)).toEqual([
      {
        field: 'tiktokPages.pages[0].readAt',
        code: 'INVALID_FORMAT',
        message:
          'tiktokPages.pages[0].readAt must be a date and time with time zone, such as 2026-12-24T00:10:00-03:00',
      },
    ])
  })

  it.each(['2026-12-24T00:10:00-03:00', '2026-12-24T03:10:00Z'])(
    'accepts the reading time %s',
    (readAt) => {
      expect(rejectPages([...page, 'readAt'], readAt)).toEqual([])
    },
  )

  it('refuses a video number sent as a number', () => {
    expect(rejectPages([...insideVideo, 'videoId'], 77)).toEqual([
      {
        field: 'tiktokPages.insideVideos[0].videoId',
        code: 'INVALID_FORMAT',
        message: 'tiktokPages.insideVideos[0].videoId must be of type string',
      },
    ])
  })

  it('refuses a video number with letters', () => {
    expect(rejectPages([...insideVideo, 'videoId'], '77a')).toEqual([
      {
        field: 'tiktokPages.insideVideos[0].videoId',
        code: 'INVALID_FORMAT',
        message:
          'tiktokPages.insideVideos[0].videoId must be the video number as text, only digits',
      },
    ])
  })

  it('returns a video number of 19 digits unchanged', () => {
    const data = parseTiktokRoundBody(buildBodyWithPages())

    expect(data.tiktokPages?.posts[0].videoId).toBe('7720299344687205655')
  })

  it('lists only the short link among three posts and asks for the full link', () => {
    const fullPost = buildTiktokPages().posts[0]
    const posts = [fullPost, { ...fullPost, url: 'https://vm.tiktok.com/ZMabc/' }, fullPost]

    expect(rejectPages(['tiktokPages', 'posts'], posts)).toEqual([
      {
        field: 'tiktokPages.posts[1].url',
        code: 'INVALID_FORMAT',
        message: `tiktokPages.posts[1].url ${fullLinkProblem}`,
      },
    ])
  })

  it('lists both the short link and the absent video number', () => {
    const postRecord = {
      ...buildTiktokPages().posts[0],
      url: 'https://vm.tiktok.com/ZMabc/',
      videoId: undefined,
    }

    expect(rejectPages(post, postRecord).map(({ field }) => field)).toEqual([
      'tiktokPages.posts[0].videoId',
      'tiktokPages.posts[0].url',
    ])
  })

  it('accepts a caption of 200 characters', () => {
    expect(rejectPages([...post, 'caption'], 'a'.repeat(200))).toEqual([])
  })

  it.each([
    ['a caption', [...post, 'caption'], 'tiktokPages.posts[0].caption'],
    [
      'a comment question',
      [...insideVideo, 'commentQuestions', 0],
      'tiktokPages.insideVideos[0].commentQuestions[0]',
    ],
    [
      'the opening of a video seen inside',
      [...insideVideo, 'opening'],
      'tiktokPages.insideVideos[0].opening',
    ],
  ])('refuses %s of 201 characters', (_case, path, field) => {
    expect(rejectPages(path, 'a'.repeat(201))).toEqual([
      { field, code: 'TOO_LONG', message: `${field} must have at most 200 characters` },
    ])
  })

  it.each([
    ['a total of posts on a profile', [...profile, 'postsIn28Days'], 'tiktokPages.profiles[0].postsIn28Days'],
    ['a publication date on a post', [...post, 'publishedAt'], 'tiktokPages.posts[0].publishedAt'],
    ['an author on a video seen inside', [...insideVideo, 'author'], 'tiktokPages.insideVideos[0].author'],
  ])('refuses %s as unknown', (_case, path, field) => {
    expect(rejectPages(path, 'any')).toEqual([
      expect.objectContaining({ field, code: 'UNKNOWN_FIELD' }),
    ])
  })

  it.each(['opening', 'callToAction'])('refuses a video seen inside without %s', (name) => {
    expect(rejectPages([...insideVideo, name], undefined)).toEqual([
      expect.objectContaining({
        field: `tiktokPages.insideVideos[0].${name}`,
        code: 'REQUIRED',
      }),
    ])
  })

  it('refuses a sixth comment question', () => {
    const questions = Array.from({ length: 6 }, () => 'Funciona em português?')

    expect(rejectPages([...insideVideo, 'commentQuestions'], questions)).toEqual([
      expect.objectContaining({
        field: 'tiktokPages.insideVideos[0].commentQuestions',
        code: 'TOO_MANY',
      }),
    ])
  })

  it('refuses a thirteenth video seen inside', () => {
    const videos = Array.from({ length: 13 }, () => buildTiktokPages().insideVideos[0])

    expect(rejectPages(['tiktokPages', 'insideVideos'], videos)).toEqual([
      expect.objectContaining({ field: 'tiktokPages.insideVideos', code: 'TOO_MANY' }),
    ])
  })

  it.each([
    ['pages', 45, 44],
    ['searches', 25, 24],
    ['insideVideos', 37, 36],
  ])('refuses an item of %s out of its range', (list, item, maximum) => {
    const field = `tiktokPages.${list}[0].item`

    expect(rejectPages(['tiktokPages', list, 0, 'item'], item)).toEqual([
      { field, code: 'INVALID_FORMAT', message: `${field} must be at most ${maximum}` },
    ])
  })

  it.each([
    ['pages', 0, 1],
    ['searches', 6, 7],
    ['insideVideos', 24, 25],
  ])('refuses an item of %s below its range', (list, item, minimum) => {
    const field = `tiktokPages.${list}[0].item`

    expect(rejectPages(['tiktokPages', list, 0, 'item'], item)).toEqual([
      { field, code: 'INVALID_FORMAT', message: `${field} must be at least ${minimum}` },
    ])
  })

  it.each([
    ['profile', [...profile, 'account'], 'tiktokPages.profiles[0].account'],
    ['post', [...post, 'account'], 'tiktokPages.posts[0].account'],
  ])('refuses the account of a %s written with @', (_case, path, field) => {
    expect(rejectPages(path, '@tldv.io')).toEqual([
      {
        field,
        code: 'INVALID_FORMAT',
        message: `${field} must be the account without @, such as tldv.io`,
      },
    ])
  })

  it('requires at least one item where a post was seen', () => {
    const postRecord = {
      ...buildTiktokPages().posts[0],
      seenIn: [],
      views: { missing: 'not shown' },
      viewsItem: undefined,
    }

    expect(rejectPages(post, postRecord)).toEqual([
      {
        field: 'tiktokPages.posts[0].seenIn',
        code: 'REQUIRED',
        message: 'tiktokPages.posts[0].seenIn is required',
      },
    ])
  })

  it('refuses views read on a page where the post was not seen', () => {
    const field = 'tiktokPages.posts[0].viewsItem'

    expect(rejectPages([...post, 'viewsItem'], 44)).toEqual([
      {
        field,
        code: 'INVALID_FORMAT',
        message: `${field} must be one of the items in seenIn, the page where the views were read`,
      },
    ])
  })

  const ownerShape = '{ "brand": "brand name" } or { "creator": true }'
  const wrongOwner = {
    field: 'tiktokPages.profiles[0].owner',
    code: 'INVALID_FORMAT',
    message: `tiktokPages.profiles[0].owner must be ${ownerShape}`,
  }

  it.each([
    ['a creator marked false', { creator: false }],
    ['an object without brand or creator', {}],
    ['a text', 'creator'],
  ])('shows both owner shapes for %s', (_case, owner) => {
    expect(rejectPages([...profile, 'owner'], owner)).toEqual([wrongOwner])
  })

  it('still reports personal data sent inside the owner', () => {
    expect(rejectPages([...profile, 'owner'], { creator: false, bio: 'x' })).toEqual([
      wrongOwner,
      expect.objectContaining({
        field: 'tiktokPages.profiles[0].owner.bio',
        code: 'FORBIDDEN_FIELD',
      }),
    ])
  })

  it('points at the brand when only the brand shape fits', () => {
    expect(rejectPages([...profile, 'owner'], { brand: '' })).toEqual([
      expect.objectContaining({ field: 'tiktokPages.profiles[0].owner.brand', code: 'REQUIRED' }),
    ])
  })

  it('shows both owner shapes when the owner is absent', () => {
    expect(rejectPages([...profile, 'owner'], undefined)).toEqual([
      {
        field: 'tiktokPages.profiles[0].owner',
        code: 'REQUIRED',
        message: `tiktokPages.profiles[0].owner is required, send ${ownerShape}`,
      },
    ])
  })
})
