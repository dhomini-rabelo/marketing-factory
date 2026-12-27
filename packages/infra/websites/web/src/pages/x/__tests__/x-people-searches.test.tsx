import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { XRepresentative } from '@/api/models/x-competitor'
import { buildFoundCompetitor, NAME } from '@/pages/x/__tests__/x-competitor-fixtures'
import { renderXRounds } from '@/pages/x/__tests__/x-render-page'
import { buildRound } from '@/pages/x/__tests__/x-util-fixtures'

const person = {
  handle: 'bia',
  name: 'Bia',
  url: 'https://x.com/bia',
  followers: 500,
  followersApproximate: false,
  posts: [],
} as unknown as XRepresentative

const withPeople = buildFoundCompetitor({ representatives: [person] })
const withoutPeople = buildFoundCompetitor({
  name: 'Fathom',
  representatives: [],
  representativeSearch: { queries: ['fathom founder'], profilesOpened: 3 },
})

describe('procuramos e não achamos com mais de uma empresa', () => {
  it('põe o nome da empresa sem pessoas no título do card, como o das outras', async () => {
    renderXRounds([buildRound({ competitors: [withPeople, withoutPeople] })])
    const chapter = within(await screen.findByRole('region', { name: 'Pessoas' }))

    expect(chapter.getByRole('heading', { name: `Como procuramos em ${NAME}` })).toBeInTheDocument()
    const heading = chapter.getByRole('heading', { name: 'Como procuramos em Fathom' })
    const card = heading.closest('.bg-card') as HTMLElement
    expect(card).toHaveTextContent('Nenhuma pessoa com vínculo comprovado')
    expect(card).toHaveTextContent('fathom founder')
    expect(card).toHaveTextContent('Perfis abertos: 3')
    expect(card.querySelector('.bg-card')).toBeNull()
    expect(chapter.queryByRole('heading', { name: 'Fathom' })).not.toBeInTheDocument()
  })
})
