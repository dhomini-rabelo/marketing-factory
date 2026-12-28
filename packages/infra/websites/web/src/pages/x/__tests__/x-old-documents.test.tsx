import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { XCollectionStatus } from '@/api/models/x-competitor'
import {
  XGapStrength,
  type XCategoryDocument,
  type XConclusion,
} from '@/api/models/x-round-document'
import { renderXRounds } from '@/pages/x/__tests__/x-render-page'
import { buildCompetitor, buildRound, buildSynthesis } from '@/pages/x/__tests__/x-util-fixtures'

const competitors = ['tl;dv', 'Fathom', 'Fireflies'].map((name) => buildCompetitor({ name }))

function buildOldConclusion(title: string): XConclusion {
  return {
    chapter: null,
    title,
    support: `Apoio de ${title}`,
    certainty: null,
    certaintyReason: null,
    limit: 'Limite da leitura',
    evidence: [],
  }
}

const category: XCategoryDocument = {
  collectedAt: '2026-12-20T12:00:00.000Z',
  status: XCollectionStatus.COMPLETE,
  searches: [],
  signals: [],
  posts: null,
  terms: null,
  requests: [],
  limits: { postsSeen: 0, notes: null, missing: [] },
}

const synthesis = buildSynthesis({
  conclusions: [buildOldConclusion('Primeira antiga'), buildOldConclusion('Segunda antiga')],
  publicQuotes: null,
  gaps: [
    {
      title: 'Ninguém fala de português',
      why: 'Os pedidos ficam sem resposta.',
      strength: XGapStrength.STRONG,
      couldBeWrong: null,
      evidence: [],
    },
  ],
  saturated: null,
})

async function renderOldRound() {
  renderXRounds([buildRound({ competitors, category, synthesis })])
  await screen.findByRole('region', { name: 'Categoria' })
}

function getRegion(name: string) {
  return within(screen.getByRole('region', { name }))
}

function getSummaryChapter() {
  const chapter = screen.getAllByRole('region', { name: 'Resumo' })[0]!
  expect(chapter).toHaveAttribute('id', 'x-visao-geral')
  return within(chapter)
}

describe('X page with documents of the previous format', () => {
  it('shows old conclusions without certainty nor chapter link', async () => {
    await renderOldRound()

    const overview = getSummaryChapter()
    expect(overview.getByText('Primeira antiga')).toBeVisible()
    const card = within(overview.getByRole('article', { name: 'Segunda antiga' }))
    expect(card.getByText('Limite: Limite da leitura')).toBeVisible()
    expect(card.queryByRole('button', { name: /ver em/ })).not.toBeInTheDocument()
    expect(document.body).not.toHaveTextContent(/Certeza|undefined/)
    expect(document.body).not.toHaveTextContent(
      'A síntese não trouxe conclusão para este capítulo.',
    )
  })

  it('shows the parts the old collection did not read as not read', async () => {
    await renderOldRound()

    const categoryChapter = getRegion('Categoria')
    expect(
      categoryChapter.getByText('Ainda não lido. Vai mostrar as palavras que o público usa.'),
    ).toBeVisible()
    expect(categoryChapter.getAllByText(/^Ainda não lido\. Vai mostrar/).length).toBeGreaterThan(1)
    expect(categoryChapter.queryByText(/Procuramos e não achamos as palavras/)).toBeNull()

    const gaps = getRegion('Espaço vazio')
    expect(gaps.getByText('Ainda não lido. Vai mostrar assunto saturado.')).toBeVisible()
    expect(gaps.getByText('Ainda não coletado')).toBeVisible()
    expect(
      getSummaryChapter().getByText('Ainda não lido. Vai mostrar as frases do público.'),
    ).toBeVisible()
  })
})
