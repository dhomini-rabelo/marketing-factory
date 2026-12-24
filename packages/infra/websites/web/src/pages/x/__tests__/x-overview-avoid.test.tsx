import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { type XAvoidItem, XEvidenceKind } from '@/api/models/x-round-document'
import { renderXRounds } from '@/pages/x/__tests__/x-render-page'
import { buildRound, buildSynthesis } from '@/pages/x/__tests__/x-util-fixtures'

const TITLE = 'O que evitar'

function buildItems(count: number): XAvoidItem[] {
  return Array.from({ length: count }, (_, index) => ({
    title: `Armadilha ${index + 1}`,
    reason: `Motivo ${index + 1}`,
    evidence: [{ kind: XEvidenceKind.POST, url: `https://x.com/someone/status/${index + 1}` }],
  }))
}

async function renderSection(avoid: XAvoidItem[]) {
  renderXRounds([buildRound({ synthesis: buildSynthesis({ avoid }) })])

  return within(await screen.findByRole('region', { name: TITLE }))
}

describe('X overview things to avoid', () => {
  it('shows up to five items with their reason', async () => {
    const section = await renderSection(buildItems(6))

    expect(section.getByText('Armadilha 5')).toBeInTheDocument()
    expect(section.getByText('Motivo 5')).toBeInTheDocument()
    expect(section.queryByText('Armadilha 6')).not.toBeInTheDocument()
  })

  it('opens the evidence of an item', async () => {
    const user = userEvent.setup()
    const section = await renderSection(buildItems(1))

    await user.click(section.getByText('Armadilha 1'))

    expect(section.getByRole('list', { name: 'Provas' })).toHaveTextContent(
      'prova não está mais gravada',
    )
  })

  it('says why there is nothing when the synthesis lists no item', async () => {
    const section = await renderSection([])

    expect(section.getByText('O bot não gravou o motivo')).toBeInTheDocument()
  })

  it('stays hidden while there is no synthesis', async () => {
    renderXRounds([buildRound()])

    await screen.findByRole('region', { name: 'O que se pede sem citar marca' })

    expect(screen.queryByRole('region', { name: TITLE })).not.toBeInTheDocument()
  })
})
