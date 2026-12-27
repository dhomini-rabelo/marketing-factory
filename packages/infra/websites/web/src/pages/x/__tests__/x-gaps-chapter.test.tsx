import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import {
  XCertainty,
  XConclusionChapter,
  XEvidenceKind,
  XGapStrength,
  type XSynthesisDocument,
} from '@/api/models/x-round-document'
import { renderXRounds } from '@/pages/x/__tests__/x-render-page'
import { buildCompetitor, buildRound, buildSynthesis } from '@/pages/x/__tests__/x-util-fixtures'

const [tldv, fathom, fireflies] = ['tl;dv', 'Fathom', 'Fireflies'].map((name) =>
  buildCompetitor({ name }),
)

const synthesis = buildSynthesis({
  conclusions: [
    {
      chapter: XConclusionChapter.GAPS,
      title: 'Há um espaço em português',
      support: 'Pedidos sem resposta.',
      certainty: XCertainty.MEDIUM,
      certaintyReason: '3 empresas lidas',
      limit: 'Leitura com teto',
      evidence: [],
    },
  ],
  promiseGap: 'Ninguém promete privacidade.',
  gaps: [
    {
      title: 'Ninguém fala de português',
      why: 'Os pedidos ficam sem resposta.',
      strength: XGapStrength.STRONG,
      couldBeWrong: 'A busca pode ter perdido pedidos.',
      evidence: [],
    },
  ],
  saturated: [{ title: 'Resumo automático', why: 'Todas publicam isso.', evidence: [] }],
})

async function renderChapter(overrides: Parameters<typeof buildRound>[0]) {
  renderXRounds([buildRound({ competitors: [tldv, fathom, fireflies], ...overrides })])

  return within(await screen.findByRole('region', { name: 'Espaço vazio' }))
}

describe('X gaps chapter', () => {
  it('stays closed with two companies read, even with the synthesis', async () => {
    const chapter = await renderChapter({ competitors: [tldv, fathom], synthesis })

    expect(
      chapter.getByText(
        'Entra com 3 empresas lidas. Hoje há 2. Com menos, não dá para dizer que ninguém faz.',
      ),
    ).toBeVisible()
    expect(chapter.getByText('Falta ler pelo menos 3 empresas.')).toBeVisible()
    expect(chapter.queryByText('Há um espaço em português')).not.toBeInTheDocument()
    expect(chapter.queryByText('Ninguém promete privacidade.')).not.toBeInTheDocument()
    expect(chapter.queryByRole('article')).not.toBeInTheDocument()
  })

  it('keeps the two closing sentences in one card', async () => {
    const chapter = await renderChapter({ competitors: [tldv, fathom], synthesis })

    const card = chapter.getByText('Descreve o mercado. Não recomenda conteúdo.').parentElement

    expect(card).toHaveClass('bg-card', 'rounded-3', 'shadow-1')
    expect(card).toContainElement(chapter.getByText(/Entra com 3 empresas lidas/))
  })

  it('opens with three companies, with the spaces, the promise and what is saturated', async () => {
    const chapter = await renderChapter({ synthesis })

    expect(chapter.queryByText(/Entra com 3 empresas lidas/)).not.toBeInTheDocument()
    expect(chapter.getByText('Há um espaço em português')).toBeVisible()
    expect(chapter.getByText('Descreve o mercado. Não recomenda conteúdo.')).toBeVisible()
    expect(chapter.getAllByText('Interpretação da coleta')[0]).toBeVisible()
    const gap = within(chapter.getByRole('article', { name: 'Ninguém fala de português' }))
    expect(gap.getByText('· prova forte', { exact: false })).toBeVisible()
    expect(gap.getByText('Os pedidos ficam sem resposta.')).toBeVisible()
    expect(gap.getByText('A busca pode ter perdido pedidos.')).toBeVisible()
    expect(chapter.getByText('Ninguém promete privacidade.')).toBeVisible()
    const saturated = within(chapter.getByRole('article', { name: 'Resumo automático' }))
    expect(saturated.getByText('Todas publicam isso.')).toBeVisible()
  })

  it('says what was looked for and not found', async () => {
    const chapter = await renderChapter({ synthesis: buildSynthesis() })

    expect(chapter.getByText('Procuramos e não achamos espaço sem dono.')).toBeVisible()
    expect(chapter.getByText('Procuramos e não achamos assunto saturado.')).toBeVisible()
  })

  it('says what the chapter will show while there is no synthesis', async () => {
    const chapter = await renderChapter({ synthesis: null })

    expect(
      chapter.getByText('Ainda não lido. Vai mostrar o que o mercado deixa sem dono.'),
    ).toBeVisible()
  })

  it('keeps a proof by a ruler number on screen without a place to open', async () => {
    const gap: XSynthesisDocument['gaps'][number] = {
      ...synthesis.gaps[0],
      evidence: [{ kind: XEvidenceKind.INDICATOR, key: 'baseline/medianInteractions/high' }],
    }
    const chapter = await renderChapter({ synthesis: { ...synthesis, gaps: [gap] } })

    const article = within(chapter.getByRole('article', { name: 'Ninguém fala de português' }))
    await userEvent.click(article.getByText('Ver 1 prova'))
    const proofs = within(article.getByRole('list', { name: 'Provas' }))
    expect(proofs.getAllByRole('listitem')).toHaveLength(1)
    expect(proofs.queryByRole('button')).not.toBeInTheDocument()
  })
})
