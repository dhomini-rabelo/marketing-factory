import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { CompetitorApproval } from '@/api/models/competitor'
import {
  buildCompetitorsList,
  buildRoundRoutes,
  channelRoute,
  competitorsRoute,
  PROJECT_ID,
  renderXRoutes,
  roundsRoute,
} from '@/pages/x/__tests__/x-render-page'
import { buildRound } from '@/pages/x/__tests__/x-util-fixtures'
import { XRoundStatus } from '@/api/models/x'
import { API_ROUTES } from '@/api/routes'

const FALSE_MESSAGE = /Aprove a lista de concorrentes/
const LOAD_FAILED = 'Lista de concorrentes: não foi possível carregar'
const BUTTONS = ['Copiar prompt', 'Começar nova coleta']
const loading = () => new Promise<never>(() => {})
const failed = { status: 500, body: { errors: [] } }

const partialRound = buildRound({ status: XRoundStatus.PARTIAL })

function renderHeader(list: typeof loading | typeof failed) {
  return renderXRoutes({
    [roundsRoute]: { body: { rounds: [partialRound] } },
    ...buildRoundRoutes(partialRound),
    [competitorsRoute]: list,
  })
}

describe('X page header while the competitors list is loading', () => {
  it('holds both prompts without asking to approve the list', async () => {
    renderHeader(loading)

    for (const name of BUTTONS) {
      expect(await screen.findByRole('button', { name })).toBeDisabled()
    }
    expect(screen.queryByText(FALSE_MESSAGE)).not.toBeInTheDocument()
    expect(screen.queryByText(LOAD_FAILED)).not.toBeInTheDocument()
  })
})

describe('X page header when the competitors list fails', () => {
  it('holds both prompts and tries again', async () => {
    const view = renderHeader(failed)

    expect(await screen.findByText(LOAD_FAILED)).toBeInTheDocument()
    for (const name of BUTTONS) {
      expect(screen.getByRole('button', { name })).toBeDisabled()
    }
    expect(screen.queryByText(FALSE_MESSAGE)).not.toBeInTheDocument()

    const countReads = () =>
      view.requestsTo('GET', API_ROUTES.competitors.list(PROJECT_ID)).length
    const before = countReads()
    await view.user.click(screen.getByRole('button', { name: 'Tentar de novo' }))

    await expect.poll(countReads).toBeGreaterThan(before)
  })
})

describe('X empty state when the competitors list fails', () => {
  it('holds the prompt and offers it after a successful retry', async () => {
    const list = { ...failed } as { status: number; body: unknown }
    const { user } = renderXRoutes({
      [roundsRoute]: { body: { rounds: [] } },
      [channelRoute]: { status: 404, body: { errors: [] } },
      [competitorsRoute]: list,
    })

    const message = await screen.findByText(LOAD_FAILED)
    const empty = within(
      screen.getByText('Nenhuma coleta do X gravada ainda').parentElement as HTMLElement,
    )
    expect(message).toBeInTheDocument()
    expect(empty.getByRole('button', { name: 'Copiar prompt' })).toBeDisabled()
    expect(screen.queryByText(FALSE_MESSAGE)).not.toBeInTheDocument()

    list.status = 200
    list.body = buildCompetitorsList(CompetitorApproval.APPROVED)
    await user.click(empty.getByRole('button', { name: 'Tentar de novo' }))

    expect(await empty.findByRole('button', { name: 'Copiar prompt' })).toBeEnabled()
  })
})
