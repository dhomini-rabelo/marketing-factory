import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import {
  TiktokTestOrigin,
  TiktokTone,
  type TiktokInsideVideo,
  type TiktokPost,
  type TiktokRoundData,
  type TiktokSuggestion,
  type TiktokTestSuggestion,
} from '@/api/models/tiktok-round-data'
import { renderTiktokRound } from '@/pages/channel/tiktok/__tests__/render-tiktok-round'
import {
  makeTiktokAnnotationEvidence,
  makeTiktokInsideVideo,
  makeTiktokPages,
  makeTiktokPost,
  makeTiktokRoundData,
  makeVideoId,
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

const POST_ID = makeVideoId('2026-12-01T12:00:00Z', 9)

function renderTestCiting(overrides: Partial<TiktokRoundData>, inspiredByIds: string[]) {
  const { opportunities } = makeTiktokRoundData()
  const test: TiktokTestSuggestion = {
    title: 'ata sem trabalho',
    formatTitle: 'Demonstração',
    format: 'vídeo',
    theme: 'ata',
    tone: TiktokTone.INFORMAL,
    openingExample: 'Saiu da reunião. E agora?',
    inspiredByIds,
    publications: 3,
    metric: 'salvamentos',
    unknown: 'se funciona no Brasil',
    from: { type: TiktokTestOrigin.PAIN, id: 'row-1' },
    accountHistory: null,
    evidence: makeTiktokAnnotationEvidence(),
  }

  renderTiktokRound(<OpportunitiesSection />, {
    data: { ...overrides, opportunities: { ...opportunities, tests: [test] } },
  })
}

function makeCitedRound(
  post: Partial<TiktokPost>,
  insideVideos: TiktokInsideVideo[] = [],
): Partial<TiktokRoundData> {
  return {
    scriptVersion: 2,
    tiktokPages: makeTiktokPages({
      posts: [makeTiktokPost({ videoId: POST_ID, account: 'otter', ...post })],
      insideVideos,
    }),
  }
}

describe('opportunities chapter of a round with saved pages: post as inspiration', () => {
  it('quotes the caption as caption, with the account and the link of the post', () => {
    renderTestCiting(makeCitedRound({ url: 'https://www.tiktok.com/@otter/video/1' }), [POST_ID])

    expect(screen.getByText('legenda: “Sua ata pronta em um minuto”')).toBeInTheDocument()
    expect(screen.getByText('@otter')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'abrir' })).toHaveAttribute('href', 'https://www.tiktok.com/@otter/video/1')
    expect(screen.queryByText(/abertura: /)).not.toBeInTheDocument()
  })

  it('says the caption was not informed', () => {
    renderTestCiting(makeCitedRound({ caption: { missing: 'sem legenda' } }), [POST_ID])

    expect(screen.getByText('legenda: não informada')).toBeInTheDocument()
  })

  it('quotes the opening of the post that was opened instead of the caption', () => {
    const inside = makeTiktokInsideVideo({ videoId: POST_ID, opening: 'Ainda anotando à mão?' })

    renderTestCiting(makeCitedRound({}, [inside]), [POST_ID])

    expect(screen.getByText('“Ainda anotando à mão?”')).toBeInTheDocument()
    expect(screen.queryByText(/legenda: /)).not.toBeInTheDocument()
  })

  it('names posts too when nothing was noted', () => {
    renderTestCiting(makeCitedRound({}), [])

    expect(screen.getByText('nenhum post, anúncio ou vídeo anotado')).toBeInTheDocument()
  })

  it('keeps the old text in the round without version', () => {
    renderTestCiting({}, [])

    expect(screen.getByText('nenhum anúncio ou vídeo anotado')).toBeInTheDocument()
  })
})
