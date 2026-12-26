import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { type XCompetitor, XStage, XStageStatus } from '@/api/models/x'
import {
  type XMention,
  XMentionStance,
  XProfileStatus,
  XSearchStatus,
} from '@/api/models/x-competitor'
import { XIndicatorUnit } from '@/api/models/x-indicators'
import {
  type XConclusion,
  XEvidenceKind,
  XCertainty,
  XConclusionChapter,
} from '@/api/models/x-round-document'
import { buildFoundCompetitor, NAME, postUrl } from '@/pages/x/__tests__/x-competitor-fixtures'
import { openXCompetitor } from '@/pages/x/__tests__/x-competitor-page'
import { renderXRounds } from '@/pages/x/__tests__/x-render-page'
import { buildRound, buildStages, buildSynthesis } from '@/pages/x/__tests__/x-util-fixtures'
import { buildXCompetitorKey } from '@/pages/x/utils/x-competitor-keys'

const SECTION = 'O que dizem fora da conta'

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

function listMentions(element: HTMLElement) {
  const list = within(element).getByRole('list', { name: 'Menções' })

  return Array.from(list.children) as HTMLElement[]
}

describe('o que dizem fora da conta no X', () => {
  async function open(overrides: Partial<XCompetitor> = {}) {
    const competitor = buildFoundCompetitor({
      mentions: MENTIONS,
      mentionSearches: SEARCHES,
      ...overrides,
    })
    const view = await openXCompetitor(competitor, {
      indicators: [
        {
          key: buildXCompetitorKey(NAME, 'mentions/stance/praise'),
          value: 5,
          unit: XIndicatorUnit.COUNT,
          sample: 5,
          note: null,
          previous: null,
        },
      ],
    })
    const element = view.tab.getByRole('region', { name: SECTION })

    return { ...view, element }
  }

  it('mostra os tons, os rivais citados e as três menções de mais interações', async () => {
    const { element } = await open()
    const [first, second, third] = listMentions(element)

    expect(element).toHaveTextContent('Elogio5')
    expect(element).toHaveTextContent('Rivais citados: Otter (2), Fathom (1)')
    expect(listMentions(element)).toHaveLength(3)
    expect(first).toHaveTextContent('Mencao 4')
    expect(second).toHaveTextContent('Mencao 3')
    expect(third).toHaveTextContent('Mencao 2')
  })

  it('abre todas as menções, com a sem soma no fim, e as buscas', async () => {
    const view = await open()

    await view.user.click(within(view.element).getByRole('button', { name: /ver todas as 5/ }))

    const mentions = listMentions(view.element)

    expect(mentions).toHaveLength(5)
    expect(mentions[3]).toHaveTextContent('Primeira')
    expect(mentions[4]).toHaveTextContent('Mencao 5')
    expect(within(mentions[0]).getByRole('link', { name: 'Abrir no X' })).toHaveAttribute(
      'href',
      postUrl(4),
    )

    await view.user.click(within(view.element).getByText('Buscas feitas (1)'))

    expect(within(view.element).getByText('tldv -from:tldv')).toBeVisible()
    expect(view.element).toHaveTextContent('lidos: 20 · válidos: 5')
  })

  it('leva da prova de uma conclusão à menção escondida', async () => {
    const conclusion: XConclusion = {
      title: 'Citam rival',
      support: 'Comparam',
      chapter: XConclusionChapter.POSTS,
      certainty: XCertainty.MEDIUM,
      certaintyReason: 'Amostra pequena',
      limit: 'Amostra pequena',
      evidence: [{ kind: XEvidenceKind.MENTION, url: postUrl(1) }],
    }
    const synthesis = buildSynthesis({ conclusions: [conclusion] })
    const competitor = buildFoundCompetitor({ mentions: MENTIONS })
    const { user } = renderXRounds([buildRound({ competitors: [competitor], synthesis })])
    const card = within(await screen.findByRole('article', { name: 'Citam rival' }))

    await user.click(card.getByText('Posts, sinais e limite'))
    await user.click(card.getByRole('button', { name: /Mencao 1/ }))

    const chapter = within(screen.getByRole('region', { name: 'Empresas' }))

    expect(chapter.getByText('Mencao 1', { selector: 'p' }).closest('li')).toHaveFocus()
  })

  it('diz que ninguém citou a marca, com as buscas à vista', async () => {
    const { element } = await open({ mentions: [] })

    expect(element).toHaveTextContent('Ninguém citou a marca nas buscas feitas')
    expect(within(element).getByText('tldv -from:tldv')).toBeVisible()
  })

  it('dá o motivo quando não houve busca', async () => {
    const { element } = await open({
      mentions: [],
      mentionSearches: [],
      stages: { ...buildStages(XStageStatus.DONE), [XStage.MENTIONS]: XStageStatus.NOT_STARTED },
    })

    expect(within(element).getByText('Ainda não coletado')).toBeInTheDocument()
  })

  it('aparece também no concorrente sem conta', async () => {
    const { profile } = buildFoundCompetitor()
    const { element } = await open({
      profile: { ...profile, status: XProfileStatus.NOT_FOUND, handle: null, url: null },
    })

    expect(listMentions(element)).toHaveLength(3)
  })
})
