import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ADVANCED_PATH, INITIAL_PATH, renderYoutubePage, YOUTUBE_PATH } from '@/pages/youtube/__tests__/utils/render-youtube-page'

function findTabBar() {
  return screen.getByRole('navigation', { name: 'Abas do YouTube' })
}

describe('YouTube page tabs', () => {
  it('opens on the advanced research when the address has no tab', async () => {
    renderYoutubePage(YOUTUBE_PATH)

    expect(await screen.findByRole('navigation', { name: 'Capítulos da pesquisa' })).toBeInTheDocument()
    expect(screen.getByTestId('current-path').textContent).toBe(ADVANCED_PATH)
    expect(screen.getByRole('heading', { level: 1, name: 'YouTube' })).toBeInTheDocument()
    expect(within(findTabBar()).getByRole('link', { name: 'Pesquisa avançada' })).toHaveAttribute('aria-current', 'page')
  })

  it('lists the advanced research before the initial research', () => {
    renderYoutubePage(ADVANCED_PATH)

    const links = within(findTabBar()).getAllByRole('link')
    expect(links.map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
      ['Pesquisa avançada', '/projects/p1/channels/youtube/pesquisa-avancada'],
      ['Pesquisa inicial', '/projects/p1/channels/youtube/pesquisa-inicial'],
    ])
  })

  it('goes to the initial research through its tab', async () => {
    const { user } = renderYoutubePage(ADVANCED_PATH)

    await user.click(within(findTabBar()).getByRole('link', { name: 'Pesquisa inicial' }))

    expect(screen.getByTestId('current-path').textContent).toBe(INITIAL_PATH)
    expect(await screen.findByText('Os concorrentes publicam pouco.')).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Pesquisa inicial' })).toBeInTheDocument()
    expect(within(findTabBar()).getByRole('link', { name: 'Pesquisa inicial' })).toHaveAttribute('aria-current', 'page')
  })

  it('redirects an unknown tab to the advanced research', async () => {
    renderYoutubePage(`${YOUTUBE_PATH}/nao-existe`)

    expect(await screen.findByRole('navigation', { name: 'Capítulos da pesquisa' })).toBeInTheDocument()
    expect(screen.getByTestId('current-path').textContent).toBe(ADVANCED_PATH)
  })

  it('keeps the query and the hash of an address without a tab', async () => {
    renderYoutubePage(`${YOUTUBE_PATH}?origem=menu#resumo`)

    expect(await screen.findByRole('navigation', { name: 'Capítulos da pesquisa' })).toBeInTheDocument()
    expect(screen.getByTestId('current-path').textContent).toBe(`${ADVANCED_PATH}?origem=menu#resumo`)
  })
})
