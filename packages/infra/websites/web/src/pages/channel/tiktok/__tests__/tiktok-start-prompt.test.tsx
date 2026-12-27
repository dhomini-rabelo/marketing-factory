import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '@/__tests__/utils/render-with-providers'
import { API_URL } from '@/core/config'
import { TiktokCopyPrompt } from '@/pages/channel/tiktok/components/start/tiktok-copy-prompt'
import { TiktokStartReady } from '@/pages/channel/tiktok/components/start/tiktok-start-ready'
import { buildAnalysisPrompt } from '@/pages/channel/tiktok/utils/build-analysis-prompt'

const PROMPT = buildAnalysisPrompt({ projectId: 'p1', apiUrl: API_URL })
const NEW_PROMPT = buildAnalysisPrompt({ projectId: 'p1', apiUrl: API_URL, scriptVersion: 2 })

function renderInProject(ui: Parameters<typeof renderWithProviders>[0]) {
  const view = renderWithProviders(ui, { initialEntry: '/p1', routePath: '/:projectId' })
  const writeText = vi.spyOn(navigator.clipboard, 'writeText')
  const getText = () => document.querySelector('pre')

  return { ...view, writeText, getText }
}

describe('TiktokStartReady', () => {
  it('shows the three steps in order and copies the prompt of the project', async () => {
    const { user, writeText } = renderInProject(<TiktokStartReady />)

    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      '1Salve as páginas e faça as consultas do roteiro.',
      '2Copie o prompt.',
      '3Cole no Claude com a pasta das páginas e as anotações.',
    ])

    await user.click(screen.getByRole('button', { name: 'Copiar prompt' }))

    expect(writeText).toHaveBeenCalledWith(NEW_PROMPT)
    expect(screen.getByRole('button', { name: 'Copiado' })).toBeInTheDocument()
  })

  it('keeps the prompt closed until it is asked for and closes it again', async () => {
    const { user, getText } = renderInProject(<TiktokStartReady />)

    expect(getText()).toHaveAttribute('aria-hidden', 'true')

    await user.click(screen.getByRole('button', { name: '▸ Ver o prompt' }))

    expect(getText()).toHaveAttribute('aria-hidden', 'false')

    await user.click(screen.getByRole('button', { name: '▾ Ocultar o prompt' }))

    expect(getText()).toHaveAttribute('aria-hidden', 'true')
  })

  it('opens the prompt to copy by hand when the clipboard refuses', async () => {
    const { user, writeText, getText } = renderInProject(<TiktokStartReady />)
    writeText.mockRejectedValue(new Error('denied'))

    await user.click(screen.getByRole('button', { name: 'Copiar prompt' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível copiar')
    expect(getText()).toHaveAttribute('aria-hidden', 'false')
  })
})

describe('TiktokCopyPrompt', () => {
  it('is only the button and copies the prompt of the project', async () => {
    const { user, writeText, getText } = renderInProject(<TiktokCopyPrompt />)

    expect(getText()).toBeNull()

    await user.click(screen.getByRole('button', { name: 'Copiar prompt' }))

    expect(writeText).toHaveBeenCalledWith(PROMPT)
  })

  it('shows the prompt when the clipboard refuses', async () => {
    const { user, writeText, getText } = renderInProject(<TiktokCopyPrompt />)
    writeText.mockRejectedValue(new Error('denied'))

    await user.click(screen.getByRole('button', { name: 'Copiar prompt' }))

    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(getText()?.textContent).toBe(PROMPT)

    await user.click(screen.getByRole('button', { name: 'fechar' }))

    expect(getText()).toBeNull()
  })
})
