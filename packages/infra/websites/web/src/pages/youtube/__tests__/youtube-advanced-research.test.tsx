import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { API_ROUTES } from '@/api/routes'
import { ADVANCED_PATH, renderYoutubePage } from '@/pages/youtube/__tests__/utils/render-youtube-page'
import { YOUTUBE_RESEARCH } from '@/pages/youtube/__tests__/utils/youtube-research-fixture'

const RESEARCH_ROUTE = `GET ${API_ROUTES.youtube.research('p1')}`

function getRow(table: HTMLElement, competitorName: string) {
  return within(table).getByRole('row', { name: new RegExp(competitorName) })
}

async function findTables() {
  const [channelTable, mentionTable] = await screen.findAllByRole('table')
  return { channelTable: channelTable!, mentionTable: mentionTable! }
}

describe('YouTube advanced research', () => {
  it('shows a loading message while the research is on the way', () => {
    renderYoutubePage(ADVANCED_PATH, { [RESEARCH_ROUTE]: () => new Promise(() => undefined) })

    expect(screen.getByRole('status')).toHaveTextContent('Carregando a pesquisa do YouTube...')
  })

  it('tells that there is no research yet', async () => {
    renderYoutubePage(ADVANCED_PATH, {
      [RESEARCH_ROUTE]: { status: 404, body: { error: { code: 'YOUTUBE_RESEARCH_NOT_FOUND', message: 'x' } } },
    })

    expect(await screen.findByText('Nenhuma pesquisa do YouTube gravada ainda para este projeto.')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('offers to try again after a failure and shows the research when it works', async () => {
    let calls = 0
    const { user } = renderYoutubePage(ADVANCED_PATH, {
      [RESEARCH_ROUTE]: () => {
        calls += 1
        if (calls === 1) return { status: 500, body: { error: { code: 'INTERNAL_ERROR', message: 'x' } } }
        return { body: YOUTUBE_RESEARCH }
      },
    })

    await user.click(await screen.findByRole('button', { name: 'Tentar de novo' }))

    expect(await screen.findByRole('button', { name: 'Visão geral' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('offers the overview and one button per competitor', async () => {
    const { user, container } = renderYoutubePage(ADVANCED_PATH)

    const buttons = await screen.findByRole('navigation', { name: 'Visão geral ou um concorrente' })
    expect(within(buttons).getAllByRole('button').map((button) => button.textContent)).toEqual(['Visão geral', 'Fathom', 'Otter.ai'])

    await user.click(within(buttons).getByRole('button', { name: 'Fathom' }))

    expect(within(buttons).getByRole('button', { name: 'Fathom' })).toHaveAttribute('aria-pressed', 'true')
    expect(container.querySelector('[data-secao="visao-geral"]')).not.toBeInTheDocument()
  })

  it('compares the competitor channels and the third party videos', async () => {
    renderYoutubePage(ADVANCED_PATH)

    const { channelTable, mentionTable } = await findTables()

    expect(getRow(channelTable, 'Fathom')).toHaveTextContent('141')
    expect(getRow(channelTable, 'Fathom')).toHaveTextContent('21522 lidos')
    expect(getRow(channelTable, 'Fathom')).toHaveTextContent('113,5')
    expect(getRow(channelTable, 'Fathom')).toHaveTextContent('2 min 7 s')
    expect(getRow(mentionTable, 'Fathom')).toHaveTextContent('61')
  })

  it('marks what was not measured instead of showing zero', async () => {
    renderYoutubePage(ADVANCED_PATH)

    const { channelTable } = await findTables()
    const row = getRow(channelTable, 'Otter.ai')

    expect(within(row).getAllByText('não medido')).toHaveLength(5)
    expect(row.querySelectorAll('[data-value="0"]')).toHaveLength(0)
  })

  it('keeps the caveats next to the numbers and lists what the screen does not know', async () => {
    renderYoutubePage(ADVANCED_PATH)

    await findTables()

    expect(screen.getByText(/A lista cobre só a aba de vídeos/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'este canal' })).toHaveAttribute('href', 'https://www.youtube.com/channel/fathom')
    expect(screen.getByText(/contagem da amostra achada nas buscas/)).toBeInTheDocument()
    expect(screen.getByText('Esta tela não sabe')).toBeInTheDocument()
    expect(screen.getByText('Quanto cobram os criadores')).toBeInTheDocument()
    expect(screen.getAllByText(/classificado por IA/).length).toBeGreaterThan(0)
  })
})
