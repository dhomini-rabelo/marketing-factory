import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { TiktokRoundData, TiktokSuggestion } from '@/api/models/tiktok-round-data'
import { renderTiktokRound } from '@/pages/channel/tiktok/__tests__/render-tiktok-round'
import {
  makeTiktokAnnotationEvidence,
  makeTiktokRoundData,
} from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import { OpportunitiesSection } from '@/pages/channel/tiktok/components/chapters/opportunities/opportunities-section'
import { makeInsidePages } from '@/pages/channel/tiktok/utils/__tests__/inside-pages'

const NOTE = 'hipóteses para testar, não conclusões'

function makeSuggestion(title: string): TiktokSuggestion {
  return {
    title,
    reason: `reason of ${title}`,
    proof: `proof of ${title}`,
    conclusionId: 'unknown',
    evidence: makeTiktokAnnotationEvidence(),
  }
}

function renderChapter(overrides: Partial<TiktokRoundData>, accounts: string[] = []) {
  const { opportunities } = makeTiktokRoundData()

  return renderTiktokRound(<OpportunitiesSection />, {
    data: {
      ...overrides,
      opportunities: { ...opportunities, creatorsToContact: accounts.map(makeSuggestion) },
    },
  })
}

const PAGES_ROUND = {
  scriptVersion: 2 as const,
  tiktokPages: makeInsidePages([{ country: 'BR' }, { country: 'US' }]),
}

describe('opportunities chapter of a round with saved pages: note', () => {
  it('says the chapter holds hypotheses', () => {
    renderChapter(PAGES_ROUND)

    expect(screen.getByText(NOTE)).toBeInTheDocument()
  })

  it('keeps the round without version without the note', () => {
    renderChapter({})

    expect(screen.queryByText(NOTE)).not.toBeInTheDocument()
  })
})

describe('opportunities chapter of a round with saved pages: country of the creator', () => {
  it('shows the country read from the opened videos, after the account, in the order sent', () => {
    renderChapter(PAGES_ROUND, ['creator2', '@CREATOR1', '@creator3', '@nobody', 'Uma pessoa da ata'])

    const table = within(screen.getByRole('table', { name: 'Criador para procurar' }))
    const headers = table.getAllByRole('columnheader').map((header) => header.textContent)
    const countries = table.getAllByRole('row').slice(1).map((row) => within(row).getAllByRole('cell')[0].textContent)

    expect(headers.slice(0, 3)).toEqual(['Criador para procurar', 'País', 'Motivo'])
    expect(countries).toEqual([
      'Estados Unidos',
      'Brasil',
      'País não confirmado',
      'País não confirmado',
      'País não confirmado',
    ])
  })

  it('keeps the Brazilian title and no country column in the round without version', () => {
    renderChapter({}, ['@ana'])

    const table = within(screen.getByRole('table', { name: 'Criador do Brasil para procurar' }))
    expect(table.queryByRole('columnheader', { name: 'País' })).not.toBeInTheDocument()
  })
})

describe('opportunities chapter of a round with saved pages: missing suggestions', () => {
  it('says which readings did not come for formats, tests and creators', () => {
    const { opportunities } = makeTiktokRoundData()

    renderTiktokRound(<OpportunitiesSection />, {
      data: {
        ...PAGES_ROUND,
        queries: [],
        opportunities: { ...opportunities, formats: [], creatorsToContact: [], tests: [] },
      },
    })

    expect(screen.getByText(/^Nenhum formato sugerido\. Esta rodada não trouxe:/)).toBeInTheDocument()
    expect(screen.getByText(/^Nenhum criador sugerido\. Esta rodada não trouxe:/)).toBeInTheDocument()
    expect(
      screen.getByText('Nenhum teste sugerido: cada teste parte de um formato sugerido.'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('table', { name: 'Criador para procurar' })).not.toBeInTheDocument()
  })
})
