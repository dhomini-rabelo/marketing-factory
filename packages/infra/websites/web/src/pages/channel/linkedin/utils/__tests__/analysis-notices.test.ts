import { describe, expect, it } from 'vitest'
import { buildAnalysisNotices, formatAnalysisDate } from '@/pages/channel/linkedin/utils/analysis-notices'
import { buildAnalysis } from '@/pages/channel/linkedin/utils/__tests__/analysis-factory'

describe('formatAnalysisDate', () => {
  it('formats an ISO date and datetime as day/month/year', () => {
    expect(formatAnalysisDate('2026-12-08')).toBe('08/12/2026')
    expect(formatAnalysisDate('2026-12-08T10:00:00.000Z')).toBe('08/12/2026')
  })

  it('returns the original text when it is not a date', () => {
    expect(formatAnalysisDate('ontem')).toBe('ontem')
  })
})

describe('buildAnalysisNotices', () => {
  it('has no notice when the analysis covers every approved competitor and is current', () => {
    const notices = buildAnalysisNotices({ analysis: buildAnalysis(), approvedCount: 2, latestCollectedAt: '2026-12-08' })
    expect(notices).toEqual({ partial: null, outdated: null })
  })

  it('marks partial with the missing names when the analysis lists missing competitors', () => {
    const analysis = buildAnalysis({ competitors: ['Alfa'], missingCompetitors: ['Beta'] })
    const { partial } = buildAnalysisNotices({ analysis, approvedCount: 2, latestCollectedAt: null })
    expect(partial).toEqual({ coveredCount: 1, totalCount: 2, missingNames: ['Beta'] })
  })

  it('marks partial without names when there are fewer covered than approved competitors', () => {
    const analysis = buildAnalysis({ competitors: ['Alfa'] })
    const { partial } = buildAnalysisNotices({ analysis, approvedCount: 3, latestCollectedAt: null })
    expect(partial).toEqual({ coveredCount: 1, totalCount: 3, missingNames: [] })
  })

  it('compares by day when the analysis collection has only a date', () => {
    const analysis = buildAnalysis({ collectedAt: '2026-12-08' })
    const sameDay = buildAnalysisNotices({ analysis, approvedCount: 2, latestCollectedAt: '2026-12-08T18:30:00.000Z' })
    const nextDay = buildAnalysisNotices({ analysis, approvedCount: 2, latestCollectedAt: '2026-12-09T08:00:00.000Z' })
    expect(sameDay.outdated).toBeNull()
    expect(nextDay.outdated).toEqual({ latestCollectedAt: '2026-12-09T08:00:00.000Z', analysisCollectedAt: '2026-12-08' })
  })

  it('compares by instant when the analysis collection has a time', () => {
    const analysis = buildAnalysis({ collectedAt: '2026-12-08T10:00:00.000Z' })
    const older = buildAnalysisNotices({ analysis, approvedCount: 2, latestCollectedAt: '2026-12-08T09:00:00.000Z' })
    const newer = buildAnalysisNotices({ analysis, approvedCount: 2, latestCollectedAt: '2026-12-08T11:00:00.000Z' })
    expect(older.outdated).toBeNull()
    expect(newer.outdated).not.toBeNull()
  })
})
