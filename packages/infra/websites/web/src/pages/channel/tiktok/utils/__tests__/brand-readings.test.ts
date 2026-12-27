import { describe, expect, it } from 'vitest'

import type { Competitor } from '@/api/models/competitor'
import { CompetitorRole } from '@/api/models/competitor'
import { makeMeasuredPages } from '@/pages/channel/tiktok/__tests__/measured-pages'
import {
  makeTiktokPages,
  makeTiktokProfile,
  makeTiktokRoundData,
} from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import { listBrandReadings, readTiktokPages } from '@/pages/channel/tiktok/utils/brand-readings'

function makeCompetitor(name: string, overrides: Partial<Competitor> = {}): Competitor {
  return {
    id: name,
    name,
    role: CompetitorRole.MAIN,
    marketFocus: 'Global',
    services: 'Notas de reunião',
    features: 'Transcrição',
    audience: 'Times de vendas',
    rationale: 'Concorrente direto',
    url: null,
    incorrect: false,
    qualifiedAt: '2026-12-01T00:00:00.000Z',
    ...overrides,
  }
}

describe('brand readings', () => {
  it('lists the brand profiles by item and leaves creators out', () => {
    const study = makeTiktokPages({
      profiles: [
        makeTiktokProfile({ item: 3, owner: { brand: 'Tactiq' } }),
        makeTiktokProfile({ item: 2, owner: { creator: true } }),
        makeTiktokProfile({ item: 1, owner: { brand: 'Otter' } }),
      ],
    })

    const readings = listBrandReadings(study, [])

    expect(readings.map((reading) => [reading.key, reading.brand])).toEqual([
      ['item-1', 'Otter'],
      ['item-3', 'Tactiq'],
    ])
  })

  it('puts the competitors without profile at the end, without incorrect or repeated ones', () => {
    const competitors = [
      makeCompetitor('Read AI'),
      makeCompetitor('OTTER '),
      makeCompetitor('Ghost', { incorrect: true }),
    ]
    const study = makeTiktokPages({
      profiles: [makeTiktokProfile({ owner: { brand: 'Otter' } })],
    })

    const readings = listBrandReadings(study, competitors)

    expect(readings.map((reading) => reading.brand)).toEqual(['Otter', 'Read AI'])
    expect(readings[1]).toEqual({ key: 'Read AI', brand: 'Read AI', profile: null, measured: null })
  })

  it('reads the pages only from a version 2 round', () => {
    const tiktokPages = makeTiktokPages()

    expect(readTiktokPages(makeTiktokRoundData({ scriptVersion: 2, tiktokPages }))).toBe(tiktokPages)
    expect(
      readTiktokPages(makeTiktokRoundData({ scriptVersion: undefined, tiktokPages })),
    ).toBeNull()
  })

  it('does not measure the account that was not found', () => {
    const fathom = listBrandReadings(makeMeasuredPages(), []).at(-1)

    expect(fathom?.brand).toBe('Fathom')
    expect(fathom?.measured).toBeNull()
  })

  it('measures the rhythm and the views of each account that was read', () => {
    const measured = listBrandReadings(makeMeasuredPages(), []).flatMap((reading) =>
      reading.measured === null ? [] : [reading.measured],
    )

    expect(
      measured.map(({ reading, rhythm, comparison }) => [
        reading.posts.length,
        rhythm.last28Days.count,
        rhythm.last84Days.count,
        comparison.median,
      ]),
    ).toEqual([
      [48, 12, 24, 2970],
      [5, 3, 3, 165],
      [64, 0, 0, 331.5],
      [66, 0, 0, 798.5],
      [10, 0, 0, 928.5],
    ])
  })
})
