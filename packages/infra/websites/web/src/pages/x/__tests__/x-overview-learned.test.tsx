import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import {
  XEvidenceKind,
  type XConclusion,
  XCertainty,
  XConclusionChapter,
} from '@/api/models/x-round-document'
import { renderXRounds } from '@/pages/x/__tests__/x-render-page'
import { buildRound, buildSynthesis } from '@/pages/x/__tests__/x-util-fixtures'

function buildConclusion(title: string): XConclusion {
  return {
    title,
    support: `Apoio de ${title}`,
    chapter: XConclusionChapter.POSTS,
    certainty: XCertainty.MEDIUM,
    certaintyReason: 'Amostra pequena',
    limit: `Limite de ${title}`,
    evidence: [{ kind: XEvidenceKind.POST, url: 'https://x.com/conta/status/1' }],
  }
}

function renderSynthesis(conclusions: XConclusion[] | null) {
  const synthesis = conclusions && buildSynthesis({ conclusions })
  renderXRounds([buildRound({ synthesis })])
  return screen.findByRole('region', { name: 'O que aprendemos' })
}

describe('X overview: what we learned', () => {
  it('shows at most six conclusions with their support and no advice, marked as a bot reading', async () => {
    const titles = ['A', 'B', 'C', 'D', 'E', 'F', 'G']
    const section = await renderSynthesis(titles.map(buildConclusion))

    expect(within(section).getAllByRole('article')).toHaveLength(6)
    expect(within(section).getByText('Leitura do bot')).toBeVisible()
    const card = within(section).getByRole('article', { name: 'A' })
    expect(within(card).getByText('Apoio de A')).toBeVisible()
    expect(within(card).queryByText('Para o Cally')).not.toBeInTheDocument()
    expect(within(card).getByText('Limite: Limite de A')).not.toBeVisible()
  })

  it('opens the evidence and the limit of a conclusion', async () => {
    const section = await renderSynthesis([buildConclusion('A')])

    await userEvent.click(within(section).getByText('Posts, sinais e limite'))

    expect(within(section).getByText('Limite: Limite de A')).toBeVisible()
    expect(within(section).getByRole('list', { name: 'Provas' })).toBeVisible()
  })

  it('explains that the conclusions come when the collection ends', async () => {
    const section = await renderSynthesis(null)

    expect(
      within(section).getByText('As conclusões entram quando a coleta terminar'),
    ).toBeVisible()
    expect(within(section).queryByText('Leitura do bot')).not.toBeInTheDocument()
  })

  it('gives the reason when the synthesis has no conclusion', async () => {
    const section = await renderSynthesis([])

    expect(within(section).getByText('O bot não gravou o motivo')).toBeVisible()
  })
})
