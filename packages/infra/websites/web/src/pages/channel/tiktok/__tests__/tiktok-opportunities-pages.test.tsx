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
  tiktokPages: makeInsidePages([{ country: 'BR' }, { country: 'US' }, { country: null }]),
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
