import { describe, expect, it } from 'vitest'
import { buildAnalysisStatus, type AnalysisRequestState } from '@/pages/channel/linkedin/utils/analysis-status'
import { buildAnalysis } from '@/pages/channel/linkedin/utils/__tests__/analysis-factory'

const savedRequest: AnalysisRequestState = {
  isLoading: false,
  isError: false,
  isNotSaved: false,
  data: buildAnalysis({ analyzedAt: '2026-12-10', collectedAt: '2026-12-08' }),
}

describe('buildAnalysisStatus', () => {
  it('has no label while the analysis is loading', () => {
    const status = buildAnalysisStatus({
      request: { ...savedRequest, isLoading: true, data: undefined },
      latestCollectedAt: '2026-12-08T10:00:00-03:00',
    })

    expect(status).toEqual({ state: 'loading', label: null })
  })

  it('never says "not done" when the read failed', () => {
    const status = buildAnalysisStatus({
      request: { ...savedRequest, isError: true, data: undefined },
      latestCollectedAt: '2026-12-08T10:00:00-03:00',
    })

    expect(status.state).toBe('unavailable')
    expect(status.label).toBe('Não foi possível ler o estado da análise')
    expect(status.label).not.toContain('não feita')
  })

  it('says "not done" when no analysis was saved', () => {
    const status = buildAnalysisStatus({
      request: { ...savedRequest, isNotSaved: true, data: undefined },
      latestCollectedAt: '2026-12-08T10:00:00-03:00',
    })

    expect(status).toEqual({ state: 'not-done', label: 'Análise: não feita' })
  })

  it('says when the analysis was done while it covers the latest collection', () => {
    const status = buildAnalysisStatus({ request: savedRequest, latestCollectedAt: '2026-12-08T10:00:00-03:00' })

    expect(status).toEqual({ state: 'done', label: 'Análise feita em 10/12/2026' })
  })

  it('says the analysis is outdated when a newer collection exists', () => {
    const status = buildAnalysisStatus({ request: savedRequest, latestCollectedAt: '2026-12-15T10:00:00-03:00' })

    expect(status.state).toBe('outdated')
    expect(status.label).toBe(
      'Análise desatualizada: a coleta de 15/12/2026 é mais nova que a análise de 10/12/2026',
    )
  })
})
