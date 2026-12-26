import { screen } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'

import { renderWithProviders } from '@/__tests__/utils/render-with-providers'

import { XNavigationProvider } from '../components/x-navigation-provider'
import { XChapterContext } from '../contexts/x-chapter-context'
import { useXNavigation } from '../contexts/x-navigation-context'
import { useXFocusTarget } from '../hooks/use-x-focus-target'
import { useXRoundId } from '../hooks/use-x-round-id'
import type { XChapterId } from '../utils/x-chapters'
import {
  buildXCompanyDestination,
  X_CREATORS_DESTINATION,
} from '../utils/x-destination'

function Target({ text = 'Item da prova' }: { text?: string }) {
  const { ref } = useXFocusTarget<HTMLParagraphElement>('post:1')
  return <p ref={ref}>{text}</p>
}

function ChapterTarget({ chapterId, text }: { chapterId: XChapterId; text: string }) {
  return (
    <XChapterContext.Provider value={chapterId}>
      <Target text={text} />
    </XChapterContext.Provider>
  )
}

function TwoChapters() {
  const { goTo, selectCompany } = useXNavigation()
  const [isOpen, setIsOpen] = useState(true)

  return (
    <>
      <button
        type="button"
        onClick={() => goTo(buildXCompanyDestination('Fathom'), 'post:1')}
      >
        Ir à prova na empresa
      </button>
      <button type="button" onClick={() => selectCompany('Otter')}>
        Trocar de empresa
      </button>
      <button type="button" onClick={() => setIsOpen((current) => !current)}>
        Fechar ou abrir
      </button>
      <ChapterTarget chapterId="creators" text="Em Criadores" />
      {isOpen && <ChapterTarget chapterId="companies" text="Em Empresas" />}
    </>
  )
}

function Screen() {
  const { state, actions } = useXRoundId()
  const { chapterId, goTo } = useXNavigation()

  return (
    <>
      <button type="button" onClick={() => goTo(X_CREATORS_DESTINATION, 'post:1')}>
        Ir à prova
      </button>
      <button type="button" onClick={() => actions.setRoundId('round-0')}>
        Trocar de rodada
      </button>
      <button type="button" onClick={() => actions.setRoundId(null)}>
        Voltar à última
      </button>
      <output aria-label="Aba atual">{chapterId}</output>
      <XChapterContext.Provider value="creators">
        <Target key={state.roundId ?? 'latest'} />
      </XChapterContext.Provider>
    </>
  )
}

describe('XNavigationProvider on another round', () => {
  it('keeps the tab and does not focus the last proof again', async () => {
    const { user } = renderWithProviders(
      <XNavigationProvider>
        <Screen />
      </XNavigationProvider>,
    )
    await user.click(screen.getByRole('button', { name: 'Ir à prova' }))
    expect(screen.getByText('Item da prova')).toHaveFocus()

    await user.click(screen.getByRole('button', { name: 'Trocar de rodada' }))

    expect(screen.getByText('Item da prova')).not.toHaveFocus()
    expect(screen.getByLabelText('Aba atual')).toHaveTextContent(X_CREATORS_DESTINATION.chapterId)

    await user.click(screen.getByRole('button', { name: 'Voltar à última' }))

    expect(screen.getByText('Item da prova')).not.toHaveFocus()
  })
})

describe('proof of an item that two chapters show', () => {
  it('focuses only the one in the chapter of the destination', async () => {
    const { user } = renderWithProviders(
      <XNavigationProvider>
        <TwoChapters />
      </XNavigationProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'Ir à prova na empresa' }))

    expect(screen.getByText('Em Empresas')).toHaveFocus()
    expect(screen.getByText('Em Criadores')).not.toHaveAttribute('tabindex')
  })

  it('does not focus again what is reopened after the company changes', async () => {
    const { user } = renderWithProviders(
      <XNavigationProvider>
        <TwoChapters />
      </XNavigationProvider>,
    )
    await user.click(screen.getByRole('button', { name: 'Ir à prova na empresa' }))
    await user.click(screen.getByRole('button', { name: 'Trocar de empresa' }))

    await user.click(screen.getByRole('button', { name: 'Fechar ou abrir' }))
    await user.click(screen.getByRole('button', { name: 'Fechar ou abrir' }))

    expect(screen.getByText('Em Empresas')).not.toHaveFocus()
  })
})
