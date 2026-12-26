import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { XMissingReason } from '@/api/models/x'
import { XProfileStatus } from '@/api/models/x-competitor'
import {
  buildFoundCompetitor,
  buildPost,
  NAME,
} from '@/pages/x/__tests__/x-competitor-fixtures'
import { renderXChapter } from '@/pages/x/__tests__/x-render-chapter'
import { buildRound, listMissing } from '@/pages/x/__tests__/x-util-fixtures'
import { XCompaniesChapter } from '@/pages/x/components/chapters/companies/x-companies-chapter'
import { useXNavigation } from '@/pages/x/contexts/x-navigation-context'
import { buildXCompanyDestination } from '@/pages/x/utils/x-destination'
import { buildXPostFocusKey } from '@/pages/x/utils/x-focus-key'
import { X_WAITS_FOR_PILOT } from '@/pages/x/utils/x-round-state'

const unopenedPost = buildPost(1, { opened: false })
const found = buildFoundCompetitor({ posts: [unopenedPost] })

const round = buildRound({
  competitors: [found],
  missing: {
    competitors: listMissing(['Fathom']),
    creators: null,
    category: null,
    synthesis: null,
  },
})

function company(name: string) {
  return within(screen.getByRole('region', { name }))
}

function picker() {
  return within(screen.getByRole('group', { name: 'Empresa' }))
}

describe('XCompaniesChapter', () => {
  it('starts on the first company read and switches by the picker', async () => {
    const { user } = renderXChapter(<XCompaniesChapter />, round)
    const first = picker().getByRole('button', { name: NAME })

    expect(first).toHaveAttribute('aria-pressed', 'true')

    await user.click(picker().getByRole('button', { name: 'Fathom, não lida' }))

    expect(first).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByRole('region', { name: 'Fathom' })).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: NAME })).not.toBeInTheDocument()
  })

  it('marks a partially read company in the picker', () => {
    renderXChapter(
      <XCompaniesChapter />,
      buildRound({
        competitors: [found],
        missing: {
          competitors: [{ name: NAME, reason: XMissingReason.PARTIAL, stages: null }],
          creators: null,
          category: null,
          synthesis: null,
        },
      }),
    )

    expect(picker().getByRole('button', { name: `${NAME}, parcial` })).toBeInTheDocument()
  })

  it('mounts the content of a part only after it is opened', async () => {
    const { user } = renderXChapter(<XCompaniesChapter />, round)
    const toggle = company(NAME).getByRole('button', { name: 'Todos os posts (1)' })

    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('region', { name: 'Todos os posts' })).not.toBeInTheDocument()

    await user.click(toggle)

    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('region', { name: 'Todos os posts' })).toBeInTheDocument()
  })

  it.each([
    { state: 'opened', opened: true },
    { state: 'unopened', opened: false },
  ])('focuses an $state post in all posts only once after reopening', async ({ opened }) => {
    const target = buildPost(1, { opened })
    function GoToPost() {
      const { goTo } = useXNavigation()
      const open = () =>
        goTo(buildXCompanyDestination(NAME, 'all-posts'), buildXPostFocusKey(target.url))

      return <button onClick={open}>ir ao post</button>
    }

    const { user } = renderXChapter(
      <>
        <GoToPost />
        <XCompaniesChapter />
      </>,
      { ...round, competitors: [buildFoundCompetitor({ posts: [target] })] },
    )

    await user.click(screen.getByRole('button', { name: 'ir ao post' }))

    const toggle = company(NAME).getByRole('button', { name: 'Todos os posts (1)' })
    const section = screen.getByRole('region', { name: 'Todos os posts' })

    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(section).toContainElement(document.activeElement as HTMLElement)

    await user.click(toggle)
    await user.click(toggle)

    expect(toggle).toHaveFocus()
  })

  it('says that a company was not read yet', async () => {
    const { user } = renderXChapter(<XCompaniesChapter />, round)

    await user.click(picker().getByRole('button', { name: 'Fathom, não lida' }))

    expect(company('Fathom').getByText('Fathom ainda não foi lida.')).toBeInTheDocument()
    expect(company('Fathom').queryByRole('button')).not.toBeInTheDocument()
  })

  it('says that an unread company waits for the pilot', async () => {
    const { user } = renderXChapter(<XCompaniesChapter isWaitingForPilot />, round)

    await user.click(picker().getByRole('button', { name: 'Fathom, não lida' }))

    expect(company('Fathom').getByText(X_WAITS_FOR_PILOT)).toBeInTheDocument()
  })

  it('keeps only what people say for a company without account', () => {
    const competitor = buildFoundCompetitor({
      profile: { ...found.profile, status: XProfileStatus.NOT_FOUND },
    })
    renderXChapter(<XCompaniesChapter />, buildRound({ competitors: [competitor] }))

    const toggles = company(NAME)
      .getAllByRole('button')
      .filter((button) => button.hasAttribute('aria-expanded'))

    expect(toggles.map((button) => button.textContent)).toEqual(['O que falam (0)+'])
  })
})
