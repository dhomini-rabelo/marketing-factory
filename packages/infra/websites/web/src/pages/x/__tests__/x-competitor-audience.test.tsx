import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { XStage, XStageStatus } from '@/api/models/x'
import { XSignalKind, XSignalOrigin, type XSignal } from '@/api/models/x-competitor'
import { XIndicatorUnit, type XIndicator } from '@/api/models/x-indicators'
import {
  type XConclusion,
  XEvidenceKind,
  XCertainty,
  XConclusionChapter,
} from '@/api/models/x-round-document'
import {
  buildFoundCompetitor,
  buildPost,
  NAME,
  postUrl,
} from '@/pages/x/__tests__/x-competitor-fixtures'
import { openXCompetitor } from '@/pages/x/__tests__/x-competitor-page'
import { buildIndicators, renderXRounds } from '@/pages/x/__tests__/x-render-page'
import {
  HEADLINE_CONCLUSION,
  buildRound,
  buildStages,
  buildSynthesis,
} from '@/pages/x/__tests__/x-util-fixtures'
import { buildXCompetitorKey } from '@/pages/x/utils/x-competitor-keys'

const SECTION = 'O que o público responde'

function buildSignal(id: number, overrides: Partial<XSignal> = {}): XSignal {
  return {
    id: `signal-${id}`,
    origin: XSignalOrigin.REPLY,
    kind: XSignalKind.QUESTION,
    topic: 'preço',
    quote: `Frase ${id}`,
    quotePt: null,
    language: 'en',
    date: `2026-11-0${id}T12:00:00.000Z`,
    sourceUrl: postUrl(1),
    brandReplied: null,
    itemUrl: null,
    ...overrides,
  }
}

function buildIndicator(path: string, value: number, sample = value): XIndicator {
  return {
    key: buildXCompetitorKey(NAME, path),
    value,
    unit: path.includes('replyRate') ? XIndicatorUnit.PERCENT : XIndicatorUnit.COUNT,
    sample,
    note: null,
    previous: null,
  }
}

const SIGNALS = [
  buildSignal(1, { brandReplied: true, quotePt: 'Quanto custa?' }),
  buildSignal(2, { topic: ' Preço ', kind: XSignalKind.COMPLAINT, brandReplied: false }),
  buildSignal(3, { origin: XSignalOrigin.MENTION, sourceUrl: postUrl(90) }),
  buildSignal(4, { topic: 'idiomas', sourceUrl: postUrl(77) }),
]

const INDICATORS = [
  buildIndicator('signals/topic/Pre%C3%A7o/count', 3),
  buildIndicator('signals/replyRate/Pre%C3%A7o', 50, 2),
  buildIndicator('signals/topic/idiomas/count', 1),
  buildIndicator('signals/replyRate/idiomas', 0, 0),
  buildIndicator('signals/replyRate', 50, 2),
]

function listTopics(element: HTMLElement) {
  const list = within(element).getByRole('list', { name: 'Assuntos' })

  return Array.from(list.children) as HTMLElement[]
}

describe('o que o público responde no X', () => {
  async function open(signals = SIGNALS) {
    const competitor = buildFoundCompetitor({
      signals,
      posts: [buildPost(1, { text: 'Nosso plano novo', opened: false })],
    })
    const view = await openXCompetitor(competitor, { indicators: INDICATORS })
    const element = view.tab.getByRole('region', { name: SECTION })

    return { ...view, element }
  }

  it('mostra uma linha por assunto, do mais citado ao menos citado', async () => {
    const { element } = await open()
    const [price, languages] = listTopics(element)

    expect(listTopics(element)).toHaveLength(2)
    expect(price).toHaveTextContent('preço')
    expect(price).toHaveTextContent('Respostas: 2')
    expect(price).not.toHaveTextContent('menção')
    expect(price).toHaveTextContent('Reclamação')
    expect(price).toHaveTextContent('marca respondeu 1 de 2')
    expect(languages).toHaveTextContent('idiomas')
    expect(languages).toHaveTextContent('não deu para saber se a marca respondeu')
    expect(element).toHaveTextContent('Total de respostas: 3')
  })

  it('põe os assuntos em tabela, com o nome de cada coluna', async () => {
    const { element } = await open()
    const [price] = listTopics(element)

    for (const column of ['Assunto', 'Respostas', 'Uma frase', 'Resposta da marca']) {
      expect(within(element).getByText(column)).toBeInTheDocument()
    }

    expect(within(price).getByRole('heading', { level: 4 })).toHaveTextContent(/^preço$/)
    expect(price).toHaveTextContent('Uma frase: Frase 2')
    expect(price).toHaveTextContent('Resposta da marca: marca respondeu 1 de 2')
  })

  it('abre todas as frases com a tradução e o post respondido', async () => {
    const view = await open()
    const [price, languages] = listTopics(view.element)

    await view.user.click(within(price).getByText('Ver as frases (2)'))

    const quotes = within(price).getByRole('list', { name: 'Frases sobre preço' })

    expect(quotes.children).toHaveLength(2)
    expect(quotes).toHaveTextContent('Quanto custa?')
    expect(view.element).not.toHaveTextContent('Frase 3')
    expect(within(quotes).getAllByText('Nosso plano novo')).toHaveLength(2)
    expect(languages).toHaveTextContent('O post respondido não foi gravado')
  })

  it('leva da prova de uma conclusão à taxa de resposta do assunto', async () => {
    const key = buildXCompetitorKey(NAME, 'signals/replyRate/Pre%C3%A7o')
    const conclusion: XConclusion = {
      title: 'Responde pouco',
      support: 'Metade sem resposta',
      chapter: XConclusionChapter.POSTS,
      certainty: XCertainty.MEDIUM,
      certaintyReason: 'Amostra pequena',
      limit: 'Amostra pequena',
      evidence: [{ kind: XEvidenceKind.INDICATOR, key }],
    }
    const synthesis = buildSynthesis({ conclusions: [HEADLINE_CONCLUSION, conclusion] })
    const competitor = buildFoundCompetitor({ signals: SIGNALS })
    const { user } = renderXRounds([buildRound({ competitors: [competitor], synthesis })], {
      indicators: buildIndicators({ indicators: INDICATORS }),
    })
    const card = within(await screen.findByRole('article', { name: 'Responde pouco' }))

    await user.click(card.getByRole('button', { name: /^\d+ provas?$/ }))
    await user.click(card.getByRole('button', { name: /amostra 2/ }))

    expect(screen.getByText('marca respondeu 1 de 2')).toHaveFocus()
  })

  it('diz por que não há assunto', async () => {
    const competitor = buildFoundCompetitor({
      stages: { ...buildStages(XStageStatus.DONE), [XStage.CONVERSATIONS]: XStageStatus.NOT_STARTED },
    })
    const view = await openXCompetitor(competitor)

    expect(view.section(SECTION).getByText('Ainda não coletado')).toBeInTheDocument()
    expect(view.section(SECTION).queryByRole('list')).not.toBeInTheDocument()
  })
})
