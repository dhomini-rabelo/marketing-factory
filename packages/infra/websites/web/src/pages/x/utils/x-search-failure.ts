import { type XMentionSearch, XSearchOutcome } from '@/api/models/x-competitor'

export enum XSearchFailure {
  FALLBACK = 'fallback',
  FAILED = 'failed',
}

export const X_SEARCH_FAILURE_TEXTS: Record<XSearchFailure, string> = {
  [XSearchFailure.FALLBACK]: 'A busca não funcionou; usamos uma busca alternativa.',
  [XSearchFailure.FAILED]: 'A busca não funcionou. Não dá para dizer que não existe.',
}

export function findXSearchFailure(
  searches: (Pick<XMentionSearch, 'outcome' | 'resultsRead'> | null)[],
): XSearchFailure | null {
  const failed = searches.filter((search) => search?.outcome === XSearchOutcome.OPERATOR_FAILED)

  if (failed.length === 0) {
    return null
  }

  return failed.some((search) => search?.resultsRead === 0)
    ? XSearchFailure.FAILED
    : XSearchFailure.FALLBACK
}
