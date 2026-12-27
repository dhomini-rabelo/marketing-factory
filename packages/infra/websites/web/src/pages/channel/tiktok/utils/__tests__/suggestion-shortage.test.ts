import { describe, expect, it } from 'vitest'

import { TiktokQueryStatus, type TiktokRoundData, type TiktokSuggestion } from '@/api/models/tiktok-round-data'
import {
  makeTiktokAnnotationEvidence,
  makeTiktokRoundData,
} from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import { readSuggestionShortages } from '@/pages/channel/tiktok/utils/suggestion-shortage'

function makeSuggestions(count: number): TiktokSuggestion[] {
  return Array.from({ length: count }, (_, index) => ({
    title: `@suggestion${index}`,
    reason: 'reason',
    proof: 'proof',
    conclusionId: 'unknown',
    evidence: makeTiktokAnnotationEvidence(),
  }))
}

function makePagesRound({ count = 0, doneQueries }: { count?: number; doneQueries: number[] }): TiktokRoundData {
  const data = makeTiktokRoundData({ scriptVersion: 2 })

  return {
    ...data,
    opportunities: {
      ...data.opportunities,
      formats: makeSuggestions(count),
      creatorsToContact: makeSuggestions(count),
      tests: [],
    },
    queries: data.queries.map((query) => ({
      ...query,
      status: doneQueries.includes(query.number) ? TiktokQueryStatus.DONE : TiktokQueryStatus.NOT_SEEN,
    })),
  }
}

const ALL_QUERIES = Array.from({ length: 51 }, (_, index) => index + 1)

describe('readSuggestionShortages in a round with saved pages', () => {
  it('names every reading that did not come when there is no suggestion', () => {
    expect(readSuggestionShortages(makePagesRound({ doneQueries: [1] }))).toEqual({
      formats:
        'Nenhum formato sugerido. Esta rodada não trouxe: buscas da categoria, vídeos por dentro e anúncios do Brasil e dos EUA.',
      creators:
        'Nenhum criador sugerido. Esta rodada não trouxe: buscas de marca, buscas da categoria e perfis de criadores.',
      tests: 'Nenhum teste sugerido: cada teste parte de um formato sugerido.',
    })
  })

  it.each([1, 2])('names the missing readings when there are only %i suggestions', (count) => {
    expect(readSuggestionShortages(makePagesRound({ count, doneQueries: [7, 19, 45] }))).toEqual({
      formats: 'Menos de 3 formatos. Esta rodada não trouxe: vídeos por dentro.',
      creators: 'Menos de 3 criadores. Esta rodada não trouxe: perfis de criadores.',
      tests: null,
    })
  })

  it('blames the evidence, without saying Brazil, when every reading came', () => {
    const shortages = readSuggestionShortages(makePagesRound({ doneQueries: ALL_QUERIES }))

    expect(shortages.formats).toBe('Nenhum formato sugerido: a evidência desta rodada não sustenta uma sugestão.')
    expect(shortages.creators).toBe('Nenhum criador sugerido: a evidência desta rodada não sustenta uma sugestão.')
  })

  it('says nothing about formats and creators when there are 3', () => {
    expect(readSuggestionShortages(makePagesRound({ count: 3, doneQueries: [] }))).toEqual({
      formats: null,
      creators: null,
      tests: null,
    })
  })

  it('says nothing about tests in the round without version', () => {
    const data = makeTiktokRoundData()
    const opportunities = { ...data.opportunities, formats: [], tests: [] }

    expect(readSuggestionShortages({ ...data, opportunities }).tests).toBeNull()
  })
})
