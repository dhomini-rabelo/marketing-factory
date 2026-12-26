import { describe, expect, it } from 'vitest'

import { TiktokEvidenceMarket, TiktokMarket } from '@/api/models/tiktok-round-data'
import {
  makeTiktokAnnotationEvidence,
  makeTiktokWebEvidence,
} from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import { EVIDENCE_MARKET_LABELS, MARKET_LABELS, MARKETS } from '@/pages/channel/tiktok/utils/markets'
import {
  describeDate,
  describeMissing,
  isExample,
  isMissing,
  isWebUrl,
  readListed,
} from '@/pages/channel/tiktok/utils/round-values'

describe('markets', () => {
  it('lists Brazil before abroad and never treats an unstated country as a market', () => {
    expect(MARKETS).toEqual([TiktokMarket.BRAZIL, TiktokMarket.ABROAD])
    expect(MARKETS.map((market) => MARKET_LABELS[market])).toEqual(['Brasil', 'Exterior'])
    expect(EVIDENCE_MARKET_LABELS[TiktokEvidenceMarket.UNSTATED]).toBe('país não informado')
  })
})

describe('round values', () => {
  it('tells a missing value apart from a written one, without breaking on null', () => {
    expect(isMissing({ missing: 'the tool did not show it' })).toBe(true)
    expect(isMissing('0')).toBe(false)
    expect(isMissing(false)).toBe(false)
    expect(isMissing(null)).toBe(false)
    expect(isMissing(undefined)).toBe(false)
    expect(isMissing({ other: 'x' })).toBe(false)
  })

  it('says why a value was not collected', () => {
    expect(describeMissing({ missing: 'a ferramenta não abriu' })).toBe('não coletado: a ferramenta não abriu')
  })

  it.each([
    'não coletado: a ferramenta não abriu',
    'Não coletado por falta de conta',
    'procurado, nada encontrado',
    'não pesquisado: limite atingido',
    'Não achado nas páginas abertas',
    'sem dado',
    'não informado',
    'não dá para saber',
    'não confirmado nas páginas abertas',
  ])(
    'does not repeat the prefix on "%s"',
    (missing) => {
      expect(describeMissing({ missing })).toBe(missing)
    },
  )

  it('reads a listed option and a written one the same way', () => {
    expect(readListed('informal')).toBe('informal')
    expect(readListed({ other: 'irônico' })).toBe('irônico')
  })

  it('writes a full date as day, month and year and keeps a partial one as it came', () => {
    expect(describeDate('2026-12-03')).toBe('03/12/2026')
    expect(describeDate('2026-12')).toBe('2026-12')
    expect(describeDate('março de 2025')).toBe('março de 2025')
  })

  it('accepts only http and https addresses as links', () => {
    expect(isWebUrl('https://example.com/a')).toBe(true)
    expect(isWebUrl('http://example.com')).toBe(true)
    expect(isWebUrl('javascript:alert(1)')).toBe(false)
    expect(isWebUrl('data:text/html,x')).toBe(false)
    expect(isWebUrl('www.example.com')).toBe(false)
  })

  it('marks as example what was recorded as one', () => {
    expect(isExample({ origin: 'example', statement: 'illustration' })).toBe(true)
    expect(isExample(makeTiktokAnnotationEvidence({ example: true }))).toBe(true)
    expect(isExample(makeTiktokAnnotationEvidence({ example: false }))).toBe(false)
    expect(isExample(makeTiktokWebEvidence())).toBe(false)
  })
})
