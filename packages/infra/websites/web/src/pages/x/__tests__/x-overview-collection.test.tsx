import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { XStage, XStageStatus } from '@/api/models/x'
import { renderXRounds } from '@/pages/x/__tests__/x-render-page'
import {
  buildCompetitor,
  buildRound,
  buildStages,
  buildSynthesis,
} from '@/pages/x/__tests__/x-util-fixtures'

const TITLE = 'Sobre esta coleta'

const competitor = buildCompetitor({
  collectedAt: '2026-12-10T12:00:00.000Z',
  stages: buildStages(XStageStatus.DONE, { [XStage.BEST]: XStageStatus.INTERRUPTED }),
  limits: {
    postsSeen: 1200,
    notes: 'A busca avançada parou de carregar.',
    missing: [{ field: 'mentions', reason: 'Sem tempo para as menções' }],
  },
})

async function renderSection(overrides: Parameters<typeof buildRound>[0]) {
  renderXRounds([buildRound(overrides)])

  return within(await screen.findByRole('region', { name: TITLE }))
}

describe('X overview about this collection', () => {
  it('shows the totals of the round', async () => {
    const section = await renderSection({ competitors: [competitor] })

    expect(section.getByText('posts vistos').nextSibling).toHaveTextContent('1.200')
    expect(section.getByText('documentos gravados').nextSibling).toHaveTextContent('1')
  })

  it('opens what a document says about its own reading', async () => {
    const user = userEvent.setup()
    const section = await renderSection({ competitors: [competitor] })

    await user.click(section.getByText('tl;dv'))

    expect(section.getByText('· lido em 10/12/2026 · posts vistos: 1.200')).toBeInTheDocument()
    expect(section.getByText('A busca avançada parou de carregar.')).toBeInTheDocument()
    expect(section.getByRole('list', { name: 'Lacunas: tl;dv' })).toHaveTextContent(
      'mentions: Sem tempo para as menções',
    )
    expect(section.getByRole('list', { name: 'Etapas não terminadas: tl;dv' })).toHaveTextContent(
      'melhores posts: A leitura parou antes do fim',
    )
  })

  it('shows when the synthesis was written', async () => {
    const section = await renderSection({ synthesis: buildSynthesis() })

    expect(section.getByText('· escrita em 20/12/2026')).toBeInTheDocument()
  })
})
