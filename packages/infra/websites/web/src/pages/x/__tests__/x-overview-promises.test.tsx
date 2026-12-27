import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { XProfileStatus, type XPositioning } from '@/api/models/x-competitor'
import type { XCompetitor, XRound } from '@/api/models/x'
import { renderXRounds } from '@/pages/x/__tests__/x-render-page'
import { buildCompetitor, buildRound, buildSynthesis } from '@/pages/x/__tests__/x-util-fixtures'

const positioning = {
  promise: { text: 'Resumo pronto', evidenceUrls: ['https://x.com/tldv/status/1'] },
  audience: { text: 'Times de vendas', evidenceUrls: [] },
  proof: null,
  difference: null,
} as XPositioning

async function renderPromises(overrides: Partial<XRound> = {}) {
  renderXRounds([buildRound({ competitors: [buildCompetitor({ positioning, profile: { status: XProfileStatus.FOUND } as XCompetitor['profile'] })], ...overrides })])
  return screen.findByRole('region', { name: 'O que prometem' })
}

describe('X posts: what each one promises', () => {
  it('opens with the gap of the synthesis and shows one card for each competitor', async () => {
    const synthesis = buildSynthesis({ promiseGap: 'Todos vendem o resumo.' })
    const section = await renderPromises({ synthesis })
    const card = within(within(section).getByRole('group', { name: 'tl;dv' }))

    expect(within(section).getByText('Todos vendem o resumo.')).toBeVisible()
    expect(card.getByText('Interpretação da coleta')).toBeVisible()
    expect(card.getByText('Resumo pronto')).toBeVisible()
    expect(card.getByText('Times de vendas')).toBeVisible()
    expect(card.getByText('Os posts lidos não deixam claro: prova, diferença.')).toBeVisible()
  })

  it('opens the posts that prove a claim and says when a claim has no proof', async () => {
    const section = await renderPromises()

    const proven = within(section).getByText('Resumo pronto').closest('details') as HTMLElement
    const unproven = within(section).getByText('Times de vendas').closest('details') as HTMLElement

    await userEvent.click(within(section).getByText('Resumo pronto'))
    expect(within(proven).getByRole('list', { name: 'Provas' })).toBeVisible()
    expect(within(proven).getByRole('listitem')).toBeVisible()
    expect(within(proven).queryByText('A coleta não anotou o motivo')).not.toBeInTheDocument()

    await userEvent.click(within(section).getByText('Times de vendas'))
    expect(within(unproven).getByText('A coleta não anotou o motivo')).toBeVisible()
    expect(within(unproven).queryByRole('listitem')).not.toBeInTheDocument()
  })

  it('says when a competitor has no account', async () => {
    const competitor = buildCompetitor({
      profile: { status: XProfileStatus.NOT_FOUND } as XCompetitor['profile'],
    })
    const section = await renderPromises({ competitors: [competitor] })

    expect(within(section).getByRole('group', { name: 'tl;dv' })).toHaveTextContent(
      'Não achamos conta oficial no X.',
    )
  })
})
