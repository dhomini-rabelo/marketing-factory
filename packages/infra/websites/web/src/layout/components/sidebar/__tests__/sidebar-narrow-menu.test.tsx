import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { API_ROUTES } from '@/api/routes'
import { mockApi } from '@/__tests__/utils/mock-api'
import { renderWithProviders } from '@/__tests__/utils/render-with-providers'
import { Sidebar } from '@/layout/components/sidebar/sidebar'

const PROJECT_ID = 'p1'

function renderSidebar() {
  mockApi({
    [`GET ${API_ROUTES.channels.list(PROJECT_ID)}`]: { body: { channels: [] } },
  })
  const { user } = renderWithProviders(<Sidebar />, {
    initialEntry: `/projects/${PROJECT_ID}`,
    routePath: '/projects/:projectId/*',
  })

  return { user, button: screen.getByRole('button', { name: 'Menu' }) }
}

describe('Sidebar narrow screen menu', () => {
  it('should open and close the project navigation from the "Menu" button', async () => {
    const { user, button } = renderSidebar()
    const navigation = screen.getByRole('navigation', { name: 'Projeto' })

    expect(button).toHaveAttribute('aria-expanded', 'false')
    expect(button).toHaveAttribute('aria-controls', navigation.id)

    await user.click(button)
    expect(button).toHaveAttribute('aria-expanded', 'true')

    await user.click(button)
    expect(button).toHaveAttribute('aria-expanded', 'false')
  })

  it('should close the menu when a link of the navigation is followed', async () => {
    const { user, button } = renderSidebar()
    await user.click(button)

    const navigation = screen.getByRole('navigation', { name: 'Projeto' })
    await user.click(within(navigation).getAllByRole('link')[0])

    expect(button).toHaveAttribute('aria-expanded', 'false')
  })

  it('should open by keyboard and close with Escape, giving the focus back to the button', async () => {
    const { user, button } = renderSidebar()
    const navigation = screen.getByRole('navigation', { name: 'Projeto' })
    button.focus()

    await user.keyboard('{Enter}')
    expect(button).toHaveAttribute('aria-expanded', 'true')

    await user.tab()
    expect(navigation).toContainElement(document.activeElement as HTMLElement)

    await user.keyboard('{Escape}')
    expect(button).toHaveAttribute('aria-expanded', 'false')
    expect(button).toHaveFocus()
  })
})
