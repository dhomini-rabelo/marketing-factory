import {
  SEARCH_SNAPSHOT_PROMPT_FILES,
  SEARCH_SNAPSHOT_PROMPT_FINAL_ANSWER,
  SEARCH_SNAPSHOT_PROMPT_INTRO,
  SEARCH_SNAPSHOT_PROMPT_READING_RULES,
  SEARCH_SNAPSHOT_PROMPT_REFUSALS,
} from '@/layout/utils/prompts/search-snapshot-prompt-text'

type PromptInput = {
  projectId: string
  apiUrl: string
}

function buildDeliverySection(projectUrl: string): string {
  const snapshotsUrl = `${projectUrl}/search-snapshots`

  return [
    '## Como entregar',
    `Grave com POST ${snapshotsUrl}, com o corpo em JSON compacto e \`Content-Type: application/json\`, em um envio só.`,
    'O corpo é {"property": "...", "collectedAt": "AAAA-MM-DD", "periodStart": "AAAA-MM-DD", "periodEnd": "AAAA-MM-DD", "totals": {"clicks": 0, "impressions": 0, "ctr": 0, "position": 0}, "queries": [{"query": "...", "clicks": 0, "impressions": 0, "ctr": 0, "position": 0}], "pages": [{"page": "...", "clicks": 0, "impressions": 0, "ctr": 0, "position": 0}], "indexing": {"indexed": 0, "notIndexed": 0, "reasons": [{"reason": "...", "pages": 0}]} ou null}.',
    'A resposta 201 traz {"id": "...", "warnings": [...]}. Os "warnings" são avisos de conferência: não bloqueiam a gravação, e você os repete na resposta final.',
    `Confira depois com GET ${snapshotsUrl}/latest.`,
  ].join('\n')
}

export function buildSearchSnapshotPrompt({ projectId, apiUrl }: PromptInput): string {
  const projectUrl = `${apiUrl}/projects/${projectId}`

  return [
    SEARCH_SNAPSHOT_PROMPT_INTRO,
    SEARCH_SNAPSHOT_PROMPT_FILES,
    SEARCH_SNAPSHOT_PROMPT_READING_RULES,
    buildDeliverySection(projectUrl),
    SEARCH_SNAPSHOT_PROMPT_REFUSALS,
    SEARCH_SNAPSHOT_PROMPT_FINAL_ANSWER,
  ].join('\n\n')
}
