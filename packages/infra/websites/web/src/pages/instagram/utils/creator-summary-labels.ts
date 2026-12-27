import type { InstagramCreatorLanguageSummary, InstagramLanguage } from '@/api/models/instagram'
import { formatAmount, formatCount, formatTimes } from './format'
import { describeMissing, LANGUAGE_LABELS } from './post-labels'

const FEW_MEASURED_CREATORS = 'menos de 5 criadores medidos'
const FEW_CREATOR_RESULTS = 'menos de 5 criadores com resultado'
const NO_CONNECTION_CHECKED = 'a ligação de nenhum deles foi conferida'

export function describeSummaryHeading(language: InstagramLanguage): string {
  return `Resumo em ${LANGUAGE_LABELS[language]}`
}

export function describeSummaryTotal({ total, language }: InstagramCreatorLanguageSummary): string {
  const creators = formatAmount({
    value: total,
    singular: 'criador',
    plural: 'criadores',
  })
  return `${creators} em ${LANGUAGE_LABELS[language]} com vídeo no acervo`
}

export function describeSummaryViews(summary: InstagramCreatorLanguageSummary): string {
  const value =
    summary.medianViews === null
      ? describeMissing(FEW_MEASURED_CREATORS)
      : formatCount(summary.medianViews)
  return `visualizações habituais (medidos ${summary.measured} de ${summary.total}): ${value}`
}

export function describeSummaryResult(summary: InstagramCreatorLanguageSummary): string {
  const value =
    summary.medianTimesNormal === null
      ? describeMissing(FEW_CREATOR_RESULTS)
      : `${formatTimes(summary.medianTimesNormal)} o normal`
  return `resultado típico do vídeo sobre a ferramenta (${summary.withResult} com resultado): ${value}`
}

export function describeSummaryComparison(summary: InstagramCreatorLanguageSummary): string {
  const { aboveNormal, belowNormal, withoutResult } = summary
  if (aboveNormal === null || belowNormal === null || withoutResult === null) {
    return `melhor ou pior que o próprio normal: ${describeMissing(FEW_MEASURED_CREATORS)}`
  }
  return `melhor que o próprio normal: ${aboveNormal} · pior: ${belowNormal} · sem resultado: ${withoutResult}`
}

export function describeSummaryConnections(summary: InstagramCreatorLanguageSummary): string {
  const value =
    summary.withConnection === null
      ? describeMissing(NO_CONNECTION_CHECKED)
      : `${summary.withConnection} de ${summary.connectionsMeasured} conferidos`
  return `com sinal de ligação: ${value}`
}
