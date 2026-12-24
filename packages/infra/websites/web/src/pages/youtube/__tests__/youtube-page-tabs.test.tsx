import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ADVANCED_PATH, renderYoutubePage, YOUTUBE_PATH } from '@/pages/youtube/__tests__/utils/render-youtube-page'

describe('YouTube page tabs', () => {
  it('opens on the initial research with the channel analysis', async () => {
    renderYoutubePage(YOUTUBE_PATH)

    expect(await screen.findByText('Os concorrentes publicam pouco.')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'YouTube' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Pesquisa inicial' })).toBeInTheDocument()
    const tabBar = screen.getByRole('navigation', { name: 'Abas do YouTube' })
    expect(within(tabBar).getByRole('link', { name: 'Pesquisa inicial' })).toHaveAttribute('aria-current', 'page')
  })

  it('goes to the advanced research through its tab', async () => {
    const { user } = renderYoutubePage(YOUTUBE_PATH)

    await user.click(screen.getByRole('link', { name: 'Pesquisa avançada' }))

    expect(screen.getByTestId('current-path')).toHaveTextContent(ADVANCED_PATH)
    expect(await screen.findByRole('navigation', { name: 'Capítulos da pesquisa' })).toBeInTheDocument()
  })

  it('redirects an unknown tab to the initial research', async () => {
    renderYoutubePage(`${YOUTUBE_PATH}/nao-existe`)

    expect(await screen.findByRole('region', { name: 'Pesquisa inicial' })).toBeInTheDocument()
    expect(screen.getByTestId('current-path').textContent).toBe(YOUTUBE_PATH)
  })
})
