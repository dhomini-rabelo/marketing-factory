import { describe, expect, it } from 'vitest'
import { buildAnalysis } from '@/pages/channel/linkedin/utils/__tests__/analysis-factory'
import { buildAnalysisParts, buildCompetitorPartId, slugifyName } from '@/pages/channel/linkedin/utils/analysis-parts'

describe('slugifyName', () => {
  it('removes accents and joins words with hyphens', () => {
    expect(slugifyName('  Pesquisa Ágil & Cia. ')).toBe('pesquisa-agil-cia')
    expect(buildCompetitorPartId('Alfa Ltda')).toBe('concorrente-alfa-ltda')
  })
})

describe('buildAnalysisParts', () => {
  it('lists every part of a complete analysis in reading order', () => {
    const ids = buildAnalysisParts(buildAnalysis()).map((part) => part.id)
    expect(ids).toEqual([
      'resumo',
      'base',
      'concorrente-alfa',
      'entre-concorrentes',
      'recomendacao',
      'confianca',
      'falta',
      'premissas',
    ])
  })

  it('keeps only the summary and the cross-competitor part when the rest is empty', () => {
    const analysis = buildAnalysis({
      base: { files: [], samples: [] },
      competitorReports: [],
      recommendation: { intro: '', items: [] },
      confidence: { rows: [], nullFields: null, divergences: [] },
      missing: [],
      assumptions: [],
    })
    expect(buildAnalysisParts(analysis).map((part) => part.id)).toEqual(['resumo', 'entre-concorrentes'])
  })
})
