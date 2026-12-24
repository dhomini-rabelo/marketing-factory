import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { renderWithProviders } from '@/__tests__/utils/render-with-providers'

import { XNavigationProvider } from '../components/x-navigation-provider'
import { useXNavigation } from '../contexts/x-navigation-context'
import { useXFocusTarget } from '../hooks/use-x-focus-target'
import { useXRoundId } from '../hooks/use-x-round-id'
import { X_CREATORS_TAB } from '../utils/x-tab'

function Target() {
  const { ref } = useXFocusTarget<HTMLParagraphElement>('post:1')
  return <p ref={ref}>Item da prova</p>
}

function Screen() {
  const { state, actions } = useXRoundId()
  const { tab, goTo } = useXNavigation()

  return (
    <>
      <button type="button" onClick={() => goTo(X_CREATORS_TAB, 'post:1')}>
        Ir à prova
      </button>
      <button type="button" onClick={() => actions.setRoundId('round-0')}>
        Trocar de rodada
      </button>
      <button type="button" onClick={() => actions.setRoundId(null)}>
        Voltar à última
      </button>
      <output aria-label="Aba atual">{tab.kind}</output>
      <Target key={state.roundId ?? 'latest'} />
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
    expect(screen.getByLabelText('Aba atual')).toHaveTextContent(X_CREATORS_TAB.kind)

    await user.click(screen.getByRole('button', { name: 'Voltar à última' }))

    expect(screen.getByText('Item da prova')).not.toHaveFocus()
  })
})
