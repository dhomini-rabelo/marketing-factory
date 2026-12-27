import type { ConfidenceTexts } from '@/pages/seo/utils/overview-confidence'

export const YOUTUBE_CONFIDENCE_TEXTS: ConfidenceTexts = {
  legend: { high: 'lido na página do canal', medium: 'amostra dos vídeos lidos', low: 'classificado por IA' },
  hints: {
    high: 'Confiança alta: número mostrado pela própria página do canal.',
    medium: 'Confiança média: calculado só com os vídeos lidos.',
    low: 'Confiança baixa: classificação feita por IA.',
  },
}
