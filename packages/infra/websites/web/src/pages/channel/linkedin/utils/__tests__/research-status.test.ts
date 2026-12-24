import { describe, expect, it } from 'vitest'
import { buildCompetitor } from '@/pages/channel/linkedin/utils/__tests__/research-factory'
import { buildCompetitorData } from '@/pages/channel/linkedin/utils/__tests__/linkedin-factory'
import { buildResearchStatus, formatCollectionDate } from '@/pages/channel/linkedin/utils/research-status'

const alfa = buildCompetitor('Alfa Pesquisa')
const beta = buildCompetitor('Beta Insights')

describe('buildResearchStatus', () => {
  it('is not done when no approved competitor has data', () => {
    const status = buildResearchStatus([alfa, beta], [])

    expect(status.state).toBe('not-done')
    expect(status.approvedTotal).toBe(2)
    expect(status.collectedNames).toEqual([])
    expect(status.missingNames).toEqual(['Alfa Pesquisa', 'Beta Insights'])
    expect(status.latestCollectedAt).toBeNull()
    expect(status.latestCollectionDate).toBeNull()
  })

  it('is partial when an approved competitor has no data and lists who is missing', () => {
    const status = buildResearchStatus([alfa, beta], [buildCompetitorData()])

    expect(status.state).toBe('partial')
    expect(status.collectedNames).toEqual(['Alfa Pesquisa'])
    expect(status.missingNames).toEqual(['Beta Insights'])
    expect(status.partialNames).toEqual([])
  })

  it('is partial when every competitor has data but one came with status partial', () => {
    const status = buildResearchStatus(
      [alfa, beta],
      [
        buildCompetitorData(),
        buildCompetitorData({ name: 'Beta Insights', normalizedName: 'beta insights', status: 'partial' }),
      ],
    )

    expect(status.state).toBe('partial')
    expect(status.missingNames).toEqual([])
    expect(status.partialNames).toEqual(['Beta Insights'])
  })

  it('is complete when every approved competitor has complete data', () => {
    const status = buildResearchStatus(
      [alfa, beta],
      [buildCompetitorData(), buildCompetitorData({ name: 'Beta Insights', normalizedName: 'beta insights' })],
    )

    expect(status.state).toBe('complete')
    expect(status.approvedTotal).toBe(2)
    expect(status.collectedNames).toEqual(['Alfa Pesquisa', 'Beta Insights'])
  })

  it('ignores incorrect competitors and data of competitors that are not approved', () => {
    const status = buildResearchStatus(
      [alfa, buildCompetitor('Gama Dados', { incorrect: true })],
      [buildCompetitorData(), buildCompetitorData({ name: 'Outra', normalizedName: 'outra' })],
    )

    expect(status.state).toBe('complete')
    expect(status.approvedTotal).toBe(1)
  })

  it('takes the most recent collection date among the competitors', () => {
    const status = buildResearchStatus(
      [alfa, beta],
      [
        buildCompetitorData({ collectedAt: '2026-12-05T14:30:00.000Z' }),
        buildCompetitorData({
          name: 'Beta Insights',
          normalizedName: 'beta insights',
          collectedAt: '2026-12-24T00:44:00-03:00',
        }),
      ],
    )

    expect(status.latestCollectedAt).toBe('2026-12-24T00:44:00-03:00')
    expect(status.latestCollectionDate).toBe('2026-12-24')
  })
})

describe('formatCollectionDate', () => {
  it('writes the day first', () => {
    expect(formatCollectionDate('2026-12-24')).toBe('24/12/2026')
  })
})
