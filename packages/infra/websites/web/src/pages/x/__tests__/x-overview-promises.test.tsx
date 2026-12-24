import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { XProfileStatus, type XPositioning } from '@/api/models/x-competitor'
import type { XCompetitor, XRound } from '@/api/models/x'
import type { XSynthesisDocument } from '@/api/models/x-round-document'
import { renderXRounds } from '@/pages/x/__tests__/x-render-page'
import { buildCompetitor, buildRound } from '@/pages/x/__tests__/x-util-fixtures'

const positioning = {
  promise: { text: 'Resumo pronto', evidenceUrls: ['https://x.com/tldv/status/1'] },
  audience: { text: 'Times de vendas', evidenceUrls: [] },
  proof: null,
  difference: null,
} as XPositioning

async function renderPromises(overrides: Partial<XRound> = {}) {
  renderXRounds([buildRound({ competitors: [buildCompetitor({ positioning })], ...overrides })])
  return screen.findByRole('region', { name: 'O que cada um promete' })
}

describe('X overview: what each one promises', () => {
  it('opens with the gap of the synthesis and shows one line for each competitor', async () => {
    const synthesis = { conclusions: [], promiseGap: 'Todos vendem o resumo.' }
    const section = await renderPromises({ synthesis: synthesis as unknown as XSynthesisDocument })

    expect(within(section).getByText('Todos vendem o resumo.')).toBeVisible()
    expect(within(section).getByText('Leitura do bot')).toBeVisible()
    expect(within(section).getByText('Resumo pronto')).toBeVisible()
    expect(within(section).getByText('Times de vendas')).toBeVisible()
    expect(within(section).getByText('sem prova nos posts lidos', { selector: 'summary *' }))
    expect(within(section).getByRole('group', { name: 'Fathom' })).toHaveTextContent(
      'Ainda não coletado',
    )
  })

  it('opens the posts that prove the three claims', async () => {
    const section = await renderPromises()

    await userEvent.click(within(section).getByText('Resumo pronto'))

    const promise = within(section).getByRole('group', { name: 'Promessa: tl;dv' })
    expect(within(promise).getByRole('list', { name: 'Provas' })).toBeVisible()
    const audience = within(section).getByRole('group', { name: 'Com quem fala: tl;dv' })
    expect(audience).toHaveTextContent('O bot não gravou o motivo')
    const proof = within(section).getByRole('group', { name: 'Como prova: tl;dv' })
    expect(proof).toHaveTextContent('sem prova nos posts lidos')
  })

  it('says when a competitor has no account', async () => {
    const competitor = buildCompetitor({
      profile: { status: XProfileStatus.NOT_FOUND } as XCompetitor['profile'],
    })
    const section = await renderPromises({ competitors: [competitor] })

    expect(within(section).getByRole('group', { name: 'tl;dv' })).toHaveTextContent(
      'Sem conta encontrada',
    )
  })
})
