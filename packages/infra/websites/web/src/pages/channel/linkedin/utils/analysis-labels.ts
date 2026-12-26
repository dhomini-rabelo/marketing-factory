import type { AnalysisFindingKind, AnalysisRecommendationItem } from '@/api/models/linkedin-analysis'

export type AnalysisMarkKind = AnalysisFindingKind | AnalysisRecommendationItem['kind']

type AnalysisMark = {
  label: string
  className: string
}

export const ANALYSIS_MARKS: Record<AnalysisMarkKind, AnalysisMark> = {
  fact: { label: 'fato', className: 'bg-ink text-card' },
  inference: { label: 'inferência', className: 'bg-brand-soft text-brand-deep' },
  unknown: { label: 'não dá para afirmar', className: 'bg-accent text-ink' },
  hypothesis: { label: 'hipótese', className: 'bg-support-soft text-support' },
  gap: { label: 'lacuna', className: 'bg-accent text-ink' },
}

export const ANALYSIS_PARTS = {
  summary: { id: 'resumo', label: 'Resumo' },
  base: { id: 'base', label: 'O que foi lido' },
  crossCompetitor: { id: 'entre-concorrentes', label: 'Entre concorrentes' },
  recommendation: { id: 'recomendacao', label: 'Recomendação' },
  confidence: { id: 'confianca', label: 'Confiança e limites' },
  missing: { id: 'falta', label: 'O que falta coletar' },
  assumptions: { id: 'premissas', label: 'Premissas' },
}
