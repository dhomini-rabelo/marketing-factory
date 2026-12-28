import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import type { Representative } from '@/api/models/linkedin-competitor'
import { RepresentativesBlock } from '@/pages/channel/linkedin/components/representatives-block'
import { buildPeople, buildRepresentative } from '@/pages/channel/linkedin/utils/__tests__/linkedin-factory'

const FIRST_URL = 'https://www.linkedin.com/posts/exemplo-1'
const SECOND_URL = 'https://www.linkedin.com/posts/exemplo-2'
const INVALID_URL = 'javascript:alert(1)'

function renderRow(engagement: Representative['engagement']) {
  const representative = buildRepresentative({ name: 'Conta Fictícia', profileUrl: null, engagement })
  render(<RepresentativesBlock people={buildPeople({ representatives: [representative] })} />)
  return screen.getByRole('row', { name: /Conta Fictícia/ })
}

async function openEngagedPosts(row: HTMLElement, summary: string) {
  await userEvent.click(within(row).getByText(summary))
  const details = within(row).getByRole('group')
  expect(details).toHaveAttribute('open')
  return details
}

describe('representatives block', () => {
  it('lists one link per engaged post, with every kind of engagement', async () => {
    const row = renderRow([
      { postUrl: FIRST_URL, kind: 'comment' },
      { postUrl: FIRST_URL, kind: 'reaction' },
      { postUrl: SECOND_URL, kind: 'repost' },
    ])

    const details = await openEngagedPosts(row, '2 de 10')
    const links = within(details).getAllByRole('link')

    expect(links).toHaveLength(2)
    expect(within(details).getByRole('link', { name: 'post 1: curtiu e comentou' })).toHaveAttribute('href', FIRST_URL)
    expect(within(details).getByRole('link', { name: 'post 2: repostou' })).toHaveAttribute('href', SECOND_URL)
    links.forEach((link) => {
      expect(link).toHaveAttribute('target', '_blank')
      expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    })
  })

  it('shows an address that is not http as text, without a link', async () => {
    const row = renderRow([{ postUrl: INVALID_URL, kind: 'reaction' }])

    const details = await openEngagedPosts(row, '1 de 10')

    expect(details).toHaveTextContent(INVALID_URL)
    expect(within(details).queryByRole('link')).not.toBeInTheDocument()
  })

  it('shows only the zero count when there is no engagement', () => {
    const row = renderRow([])

    expect(within(row).getByRole('cell', { name: '0 de 10' })).toBeInTheDocument()
    expect(within(row).queryByRole('group')).not.toBeInTheDocument()
  })
})
