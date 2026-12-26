import { describe, expect, it } from 'vitest'
import { TiktokMarket, TiktokQueryStatus, TiktokTone } from '@domain/competitor-analysis'
import { BodyPath, changeBody } from '@infra/http/__tests__/utils/change-body'
import { buildTiktokRoundBody } from '@infra/http/__tests__/utils/tiktok-round-body'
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

  it.each([
    ['a missing enum', ['content', 'ads', 0, 'market'], undefined, 'content.ads[0].market'],
    ['a missing union', ['content', 'ads', 0, 'likes'], undefined, 'content.ads[0].likes'],
    ['a null text', ['collectedAt'], null, 'collectedAt'],
    ['a blank text', ['summary', 'explanation'], '  ', 'summary.explanation'],
  ])('reports %s as required', (_case, path, value, field) => {
    expect(reject(path, value)).toEqual([
      { field, code: 'REQUIRED', message: `${field} is required` },
    ])
  })

  it.each([
    [
      'a blank missing reason',
      ['content', 'ads', 0, 'likes'],
      { missing: '' },
      'content.ads[0].likes.missing',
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
  ])('limits %s to 200 characters', (_case, path) => {
    expect(reject(path, 'a'.repeat(201))).toMatchObject([{ code: 'TOO_LONG' }])
  })

  it('accepts a reading at the word limit', () => {
    const reading = { suggests: 'um '.repeat(300), cannotConclude: 'dois '.repeat(100) }

    expect(reject(['content', 'readings', TiktokMarket.BRAZIL], reading)).toEqual([])
  })

  it('reports an empty list that needs an item as required', () => {
    const suggestion = {
      title: 'Teste',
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
    ['a union of types', ['content', 'ads', 0, 'likes'], 7, 'must be of type string or object'],
    ['a broken link', [...quote, 'url'], 'example', 'must be a valid link'],
    ['a date out of shape', ['collectedAt'], '01/12/2026', 'must be a date in YYYY-MM-DD'],
    ['an impossible date', ['collectedAt'], '2026-02-30', 'must be a real date in YYYY-MM-DD'],
    ['a number below the range', ['queries', 0, 'number'], 0, 'must be at least 1'],
    ['a number above the range', ['queries', 0, 'number'], 34, 'must be at most 33'],
    ['a wrong missing reason', ['content', 'ads', 0, 'likes'], { missing: 5 }, 'must be of type string'],
    ['no publication', ['opportunities', 'tests', 0, 'publications'], 0, 'must be at least 1'],
    [
      'an annotation of query zero',
      [...competitorAd, 'evidence'],
      { ...annotation, queryNumber: 0 },
      'must be at least 1',
    ],
    [
      'an annotation of a query past the last one',
      [...competitorAd, 'evidence'],
      { ...annotation, queryNumber: 34 },
      'must be at most 33',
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
