import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { type XCompetitor, XMentionGroup, XStage, XStageStatus } from '@/api/models/x'
import {
  type XMention,
  XMentionStance,
  XProfileStatus,
  XSearchStatus,
} from '@/api/models/x-competitor'
import {
  type XConclusion,
  XEvidenceKind,
  XCertainty,
  XConclusionChapter,
} from '@/api/models/x-round-document'
import { buildFoundCompetitor, NAME, postUrl } from '@/pages/x/__tests__/x-competitor-fixtures'
import { openXCompetitor } from '@/pages/x/__tests__/x-competitor-page'
import { renderXRounds } from '@/pages/x/__tests__/x-render-page'
import {
  HEADLINE_CONCLUSION,
  buildRound,
  buildStages,
  buildSynthesis,
} from '@/pages/x/__tests__/x-util-fixtures'

function buildMention(number: number, overrides: Partial<XMention> = {}): XMention {
  return {
    url: postUrl(number),
    publishedAt: '2026-11-10T12:00:00.000Z',
    text: `Mencao ${number}`,
    textPt: null,
    language: 'en',
    stance: XMentionStance.PRAISE,
    rivals: [],
    metrics: { views: 100, likes: number, replies: 0, reposts: 0, bookmarks: 0 },
    metricsApproximate: false,
    speaker: null,
    switch: null,
    brandResponse: null,
    eventId: null,
    ...overrides,
  }
}

const SEARCHES = [
  {
    query: 'tldv -from:tldv',
    status: XSearchStatus.DONE,
    resultsRead: 20,
    valid: 5,
    purpose: null,
    start: null,
    end: null,
    reachedLimit: null,
    outcome: null,
  },
]

const MENTIONS = [
  buildMention(1, { textPt: 'Primeira', rivals: ['Otter'] }),
  buildMention(2, { rivals: ['otter', 'Fathom'] }),
  buildMention(3),
  buildMention(4),
  buildMention(5, {
    metrics: { views: 1, likes: null, replies: 9, reposts: 9, bookmarks: 0 },
  }),
]

const GROUPS = MENTIONS.map((mention) => ({
  competitor: NAME,
  url: mention.url,
  group: XMentionGroup.PRAISE,
}))

function listCards(element: HTMLElement) {
  return within(element)
    .queryAllByRole('list', { name: 'Menções' })
    .flatMap((list) => Array.from(list.children) as HTMLElement[])
}

describe('o que falam da empresa, no capítulo Empresas do X', () => {
  async function open(overrides: Partial<XCompetitor> = {}) {
    const competitor = buildFoundCompetitor({
      mentions: MENTIONS,
      mentionSearches: SEARCHES,
      ...overrides,
    })

    return openXCompetitor(competitor, { mentions: GROUPS })
  }

  async function openSearches(view: Awaited<ReturnType<typeof open>>) {
    const panorama = within(view.tab.getByRole('table', { name: 'Panorama' }))

    await view.user.click(panorama.getByRole('button', { name: new RegExp(NAME) }))

    return panorama
  }

  it('mostra o panorama e todas as menções no grupo, com os rivais citados', async () => {
    const view = await open()
    const praise = view.tab.getByRole('region', { name: 'Elogios' })

    expect(view.tab.getByRole('table', { name: 'Panorama' })).toBeInTheDocument()
    expect(view.tab.getByText('5 menções lidas')).toBeInTheDocument()
    expect(listCards(praise)).toHaveLength(5)
    expect(praise).toHaveTextContent('cita Otter')
    expect(praise).toHaveTextContent('cita otter, Fathom')
    expect(within(listCards(praise)[0]).getByRole('link', { name: 'Abrir no X' })).toHaveAttribute(
      'href',
      postUrl(1),
    )
    expect(view.tab.getByRole('region', { name: 'Como a empresa responde' })).toBeInTheDocument()
  })

  it('abre as buscas feitas pela linha da empresa no panorama', async () => {
    const view = await open()

    const panorama = await openSearches(view)
    const searches = within(panorama.getByRole('list', { name: 'Buscas feitas' }))

    expect(searches.getByText('tldv -from:tldv')).toBeVisible()
    expect(searches.getByRole('listitem')).toHaveTextContent('lidos: 20 · válidos: 5')
  })

  it('leva da prova de uma conclusão à menção escondida', async () => {
    const mentions = Array.from({ length: 12 }, (_, index) => buildMention(index + 1))
    const conclusion: XConclusion = {
      title: 'Citam rival',
      support: 'Comparam',
      chapter: XConclusionChapter.POSTS,
      certainty: XCertainty.MEDIUM,
      certaintyReason: 'Amostra pequena',
      limit: 'Amostra pequena',
      evidence: [{ kind: XEvidenceKind.MENTION, url: postUrl(12) }],
    }
    const synthesis = buildSynthesis({ conclusions: [HEADLINE_CONCLUSION, conclusion] })
    const competitor = buildFoundCompetitor({ mentions })
    const { user } = renderXRounds([buildRound({ competitors: [competitor], synthesis })])
    const card = within(await screen.findByRole('article', { name: 'Citam rival' }))

    await user.click(card.getByRole('button', { name: '1 prova' }))
    await user.click(card.getByRole('button', { name: /Mencao 12/ }))

    const chapter = within(screen.getByRole('region', { name: 'O que falam' }))

    expect(chapter.getByText('Mencao 12', { selector: 'p' }).closest('li')).toHaveFocus()
  })

  it('diz que procurou e não achou, com as buscas na linha do panorama', async () => {
    const view = await open({ mentions: [] })

    expect(view.tab.getByText(`Procuramos e não achamos menções a ${NAME}.`)).toBeInTheDocument()

    const panorama = await openSearches(view)

    expect(panorama.getByText('tldv -from:tldv')).toBeVisible()
  })

  it('diz que ainda não foi lido quando não houve busca', async () => {
    const view = await open({
      mentions: [],
      mentionSearches: [],
      stages: { ...buildStages(XStageStatus.DONE), [XStage.MENTIONS]: XStageStatus.NOT_STARTED },
    })

    expect(
      view.tab.getByText(`Ainda não lido. Vai mostrar menções a ${NAME}.`),
    ).toBeInTheDocument()
  })

  it('aparece também no concorrente sem conta', async () => {
    const { profile } = buildFoundCompetitor()
    const view = await open({
      profile: { ...profile, status: XProfileStatus.NOT_FOUND, handle: null, url: null },
    })

    expect(listCards(view.tab.getByRole('region', { name: 'Elogios' }))).toHaveLength(5)
  })
})
