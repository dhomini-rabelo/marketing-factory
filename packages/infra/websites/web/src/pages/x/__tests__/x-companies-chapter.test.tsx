import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { type XCompetitor, XMissingReason, XStageStatus } from '@/api/models/x'
import {
  XEventKind,
  XMentionStance,
  XProfileStatus,
  XSearchStatus,
} from '@/api/models/x-competitor'
import {
  buildFoundCompetitor,
  buildPost,
  NAME,
  postUrl,
} from '@/pages/x/__tests__/x-competitor-fixtures'
import { renderXChapter } from '@/pages/x/__tests__/x-render-chapter'
import { buildRound, buildStages, listMissing } from '@/pages/x/__tests__/x-util-fixtures'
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

function listPartTitles() {
  return company(NAME)
    .getAllByRole('button')
    .filter((button) => button.hasAttribute('aria-expanded'))
    .map((button) => button.textContent?.replace('+', ''))
}

function buildFilled(marker: string): Partial<XCompetitor> {
  const search = {
    status: XSearchStatus.DONE,
    resultsRead: 1,
    valid: 1,
    start: null,
    end: null,
    reachedLimit: false,
    outcome: null,
  }
  const mention = {
    url: postUrl(9),
    publishedAt: '2026-11-10T12:00:00.000Z',
    text: `${marker} menção`,
    textPt: null,
    language: 'pt',
    stance: XMentionStance.NEUTRAL,
    rivals: [],
    metrics: { views: 100, likes: 1, replies: 0, reposts: 0, bookmarks: 0 },
    metricsApproximate: false,
    speaker: null,
    switch: null,
    brandResponse: null,
    eventId: null,
  }
  const event = {
    id: 'e1',
    kind: XEventKind.LAUNCH,
    date: '2026-11-10',
    title: `${marker} momento`,
    evidenceUrls: [],
  }

  return {
    posts: [buildPost(1, { text: `${marker} post` })],
    mentions: [mention],
    events: [event],
    mentionSearches: [{ ...search, query: `${marker} menções`, purpose: null }],
    brandReplySearch: { ...search, query: `${marker} respostas` },
    representativeSearch: { queries: [`${marker} pessoas`], profilesOpened: 1 },
  }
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

  it('writes the situation of the company in the picker', () => {
    renderXChapter(<XCompaniesChapter />, round)

    expect(picker().getByText('não lida')).not.toHaveClass('sr-only')
  })

  it('opens with the claims of the company, without the advice for us', () => {
    const competitor = buildFoundCompetitor({
      summary: [{ claim: 'Vídeo curto rende', useForUs: 'Gravar trechos', evidenceUrls: [] }],
      limits: { postsSeen: 0, notes: 'nota do coletor', missing: [] },
    })
    renderXChapter(<XCompaniesChapter />, buildRound({ competitors: [competitor] }))

    expect(screen.getByText('Vídeo curto rende')).toBeInTheDocument()
    expect(screen.queryByText(/Gravar trechos/)).not.toBeInTheDocument()
    expect(screen.queryByText(/nota do coletor/)).not.toBeInTheDocument()
  })

  it('keeps the six parts closed, with the count in the title', () => {
    renderXChapter(<XCompaniesChapter />, round)

    expect(listPartTitles()).toEqual([
      'O que falam (0)',
      'Pessoas (0)',
      'O que publica',
      'Momentos (0)',
      'Todos os posts (1)',
      'Buscas e limites',
    ])
    expect(company(NAME).queryAllByRole('button', { expanded: true })).toEqual([])
  })

  it('leaves out the count of what was not checked', () => {
    const competitor = buildFoundCompetitor({ stages: buildStages(XStageStatus.NOT_STARTED) })
    renderXChapter(<XCompaniesChapter />, buildRound({ competitors: [competitor] }))

    expect(listPartTitles()).toEqual([
      'O que falam',
      'Pessoas',
      'O que publica',
      'Momentos',
      'Todos os posts',
      'Buscas e limites',
    ])
  })

  it.each([
    'O que falam (1)',
    'Pessoas (0)',
    'O que publica',
    'Momentos (1)',
    'Todos os posts (1)',
    'Buscas e limites',
  ])('shows only the chosen company in %s', async (title) => {
    const other = buildFoundCompetitor({ ...buildFilled('Outra pauta'), name: 'Fathom' })
    const { user } = renderXChapter(
      <XCompaniesChapter />,
      buildRound({ competitors: [buildFoundCompetitor(buildFilled('Minha pauta')), other] }),
    )

    await user.click(company(NAME).getByRole('button', { name: title }))

    expect(screen.queryByText(/Outra pauta/)).not.toBeInTheDocument()
    expect(screen.queryByRole('group', { name: 'Fathom' })).not.toBeInTheDocument()
  })

  it('shows the three searches and what was missing', async () => {
    const competitor = buildFoundCompetitor({
      ...buildFilled('busca'),
      limits: { postsSeen: 0, notes: null, missing: [{ field: 'mentions', reason: 'Sem tempo' }] },
    })
    const { user } = renderXChapter(<XCompaniesChapter />, buildRound({ competitors: [competitor] }))

    await user.click(company(NAME).getByRole('button', { name: 'Buscas e limites' }))

    const region = (name: string) => within(screen.getByRole('region', { name }))

    expect(region('Buscas por menções').getByText('busca menções')).toBeInTheDocument()
    expect(region('Busca das respostas da marca').getByText('busca respostas')).toBeInTheDocument()
    expect(region('Busca de quem fala pela empresa').getByText('busca pessoas')).toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'O que faltou' })).toBeInTheDocument()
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
