import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { XEvidenceKind, XGapStrength, type XSynthesisDocument } from '@/api/models/x-round-document'
import { renderXRounds } from '@/pages/x/__tests__/x-render-page'
import { buildRound, buildSynthesis } from '@/pages/x/__tests__/x-util-fixtures'

const synthesis = buildSynthesis({
  gaps: [
    {
      title: 'Ninguém fala de português',
      why: 'Os pedidos ficam sem resposta.',
      strength: XGapStrength.STRONG,
      couldBeWrong: 'A busca pode ter perdido pedidos.',
      evidence: [],
    },
  ],
})

async function renderChapter(overrides: Parameters<typeof buildRound>[0]) {
  renderXRounds([buildRound(overrides)])

  return within(await screen.findByRole('region', { name: 'Espaço vazio' }))
}

describe('X gaps chapter', () => {
  it('shows the gaps with their strength and reason', async () => {
    const chapter = await renderChapter({ synthesis })

    expect(chapter.getByText('Leitura do bot')).toBeInTheDocument()
    expect(chapter.getByText('· prova forte', { exact: false })).toBeInTheDocument()
    const gap = within(chapter.getByRole('article', { name: 'Ninguém fala de português' }))
    expect(gap.getByText('Os pedidos ficam sem resposta.')).toBeInTheDocument()
  })

  it('keeps a proof by a ruler number on screen without a place to open', async () => {
    const gap: XSynthesisDocument['gaps'][number] = {
      ...synthesis.gaps[0],
      evidence: [{ kind: XEvidenceKind.INDICATOR, key: 'baseline/medianInteractions/high' }],
    }
    const chapter = await renderChapter({ synthesis: { ...synthesis, gaps: [gap] } })

    const article = within(chapter.getByRole('article', { name: 'Ninguém fala de português' }))
    const proofs = within(article.getByRole('list', { name: 'Provas', hidden: true }))
    expect(proofs.getAllByRole('listitem', { hidden: true })).toHaveLength(1)
    expect(proofs.queryByRole('button', { hidden: true })).not.toBeInTheDocument()
  })
})
