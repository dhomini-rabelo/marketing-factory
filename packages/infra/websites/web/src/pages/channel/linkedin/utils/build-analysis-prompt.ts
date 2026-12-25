import type { ResearchStatus } from '@/pages/channel/linkedin/utils/research-status'
import { ANALYSIS_API_DOC_PATH, ANALYSIS_METHOD_PATH, COLLECTIONS_PATH } from '@/pages/channel/linkedin/utils/research-texts'

type BuildAnalysisPromptInput = {
  projectName: string
  projectId: string
  status: ResearchStatus
  apiUrl: string
}

function listLine(title: string, names: string[]): string[] {
  return names.length > 0 ? [`${title} (${names.length}): ${names.join(', ')}.`] : []
}

export function buildAnalysisPrompt({ projectName, projectId, status, apiUrl }: BuildAnalysisPromptInput): string {
  const collectionDate = status.latestCollectionDate ?? ''

  return [
    `Analise a pesquisa do LinkedIn do projeto "${projectName}" (id ${projectId}).`,
    '',
    ...listLine('Concorrentes coletados', status.collectedNames),
    ...listLine('Concorrentes aprovados ainda sem coleta, fora desta análise', status.missingNames),
    ...listLine('Concorrentes com coleta parcial (status partial), amostra incompleta', status.partialNames),
    `Data da coleta mais recente: ${collectionDate}.`,
    '',
    'Como fazer:',
    `1. Leia e siga o método de ${ANALYSIS_METHOD_PATH}.`,
    `2. Leia a pasta de coleta mais recente em ${COLLECTIONS_PATH}/. O app só sabe a data (${collectionDate}): a pasta é essa data, ou essa data com sufixo -2, -3 se a coleta se repetiu no dia; leia a de maior sufixo e confira o que existe.`,
    '3. Escreva o relatório como analise.md dentro dessa mesma pasta.',
    `4. Grave o mesmo resultado no app: PUT ${apiUrl}/projects/${projectId}/channels/linkedin/analysis, Content-Type: application/json. O formato do corpo está em ${ANALYSIS_API_DOC_PATH}. Confira a resposta (201 ou 200); se vier 400, corrija os campos apontados e envie de novo. Não invente dado: o que a coleta não traz vai em unknowns ou missing.`,
    '5. Mostre a pesquisa completa na resposta, não só um resumo.',
  ].join('\n')
}
