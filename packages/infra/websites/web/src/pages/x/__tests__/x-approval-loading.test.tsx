import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import {
  competitorsRoute,
  renderXRoutes,
  buildRoundRoutes,
  roundsRoute,
  channelRoute,
} from '@/pages/x/__tests__/x-render-page'
import { buildRound } from '@/pages/x/__tests__/x-util-fixtures'

const FALSE_MESSAGE = /Aprove a lista de concorrentes/
const unsettledList = {
  loading: () => new Promise<never>(() => {}),
  failed: { status: 500, body: { errors: [] } },
}

describe.each(Object.entries(unsettledList))('X page while the competitors list is %s', (_, list) => {
  it('does not ask to approve the list in the header', async () => {
    const round = buildRound()
    renderXRoutes({
      [roundsRoute]: { body: { rounds: [round] } },
      ...buildRoundRoutes(round),
      [competitorsRoute]: list,
    })

    const button = await screen.findByRole('button', { name: 'Copiar prompt' })

    expect(button).toBeEnabled()
    expect(screen.queryByText(FALSE_MESSAGE)).not.toBeInTheDocument()
  })
})

describe('X empty state when the competitors list fails', () => {
  it('offers the prompt without asking to approve the list', async () => {
    renderXRoutes({
      [roundsRoute]: { body: { rounds: [] } },
      [channelRoute]: { status: 404, body: { errors: [] } },
      [competitorsRoute]: unsettledList.failed,
    })

    const empty = await screen.findByText('Nenhuma coleta do X gravada ainda')

    expect(
      await within(empty.parentElement as HTMLElement).findByRole('button', {
        name: 'Copiar prompt',
      }),
    ).toBeEnabled()
    expect(screen.queryByText(FALSE_MESSAGE)).not.toBeInTheDocument()
  })
})
