import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { type XSignal, XSignalKind, XSignalOrigin } from '@/api/models/x-competitor'
import { type XIndicator, XIndicatorUnit } from '@/api/models/x-indicators'
import { XCreatorsQuestions } from '@/pages/x/components/creators/x-creators-questions'
import { findXCreatorsTopicCountKey } from '@/pages/x/utils/x-creators'
import { X_CREATORS_DESTINATION } from '@/pages/x/utils/x-destination'
import {
  buildCreator,
  buildCreatorsDocument,
  buildVideo,
  renderXSection,
} from './x-creators-fixtures'
import { buildIndicators } from './x-render-page'

const VIDEO_URL = 'https://x.com/ana/status/101'
const OTHER_VIDEO_URL = 'https://x.com/bia/status/202'
const COUNT_KEY = 'creators/signals/topic/Precisa%20de%20bot%3F/count'

function buildSignal(overrides: Partial<XSignal>): XSignal {
  return {
    id: 's1',
    origin: XSignalOrigin.CREATOR_VIDEO,
    kind: XSignalKind.QUESTION,
    topic: 'precisa de bot?',
    quote: 'Does the client see anything joining?',
    quotePt: 'O cliente vê alguma coisa entrando?',
    language: 'en',
    date: '2026-11-03',
    sourceUrl: VIDEO_URL,
    brandReplied: null,
    itemUrl: null,
    ...overrides,
  }
}

const signals = [
  buildSignal({ id: 's0', topic: 'Tem limite?', quote: 'E no dia 31?', language: 'pt' }),
  buildSignal({ id: 's1' }),
  buildSignal({
    id: 's2',
    quote: 'Entra um robô na sala?',
    quotePt: null,
    language: 'pt',
    date: '2026-11-01',
    sourceUrl: OTHER_VIDEO_URL,
  }),
]

const creators = buildCreatorsDocument({
  creators: [
    buildCreator({ videos: [buildVideo({ url: VIDEO_URL, repliesRead: 40 })] }),
    buildCreator({
      handle: 'bia',
      videos: [buildVideo({ url: OTHER_VIDEO_URL, repliesRead: 8 })],
    }),
  ],
  signals,
  limits: { postsSeen: 0, notes: null, missing: [] },
})

const indicators = buildIndicators({
  indicators: [{ key: COUNT_KEY, value: 7, unit: XIndicatorUnit.COUNT } as XIndicator],
})

function renderQuestions(document = creators) {
  return renderXSection(<XCreatorsQuestions creators={document} />, {
    round: { creators: document },
    indicators,
  })
}

describe('XCreatorsQuestions', () => {
  it('should list one row per topic, the most frequent first, with a quote and its video', () => {
    const { container } = renderQuestions()

    const rows = [...container.querySelectorAll('summary')]

    expect(rows).toHaveLength(2)
    expect(rows[0]).toHaveTextContent('Assunto: precisa de bot?Sinais: 7Frase: ')
    expect(screen.getByText('Assunto')).toBeInTheDocument()
    expect(screen.getByText('Frase')).toBeInTheDocument()
    expect(rows[0]).toHaveTextContent('vídeo de @ana')
    expect(rows[1]).toHaveTextContent('Tem limite?')
    expect(within(rows[0]).getByText('Does the client see anything joining?')).toHaveAttribute(
      'lang',
      'en',
    )
    expect(rows[0]).toHaveTextContent('O cliente vê alguma coisa entrando?')
    expect(rows[0].querySelector('a, button')).toBeNull()
    expect(screen.getByText('48 respostas lidas em 2 vídeos, 3 com sinal')).toBeInTheDocument()
  })

  it('should open the source video from the quotes grouped by video', async () => {
    const { user, goTo } = renderQuestions()

    await user.click(screen.getByText('precisa de bot?'))
    await user.click(screen.getByRole('button', { name: 'Abrir o vídeo de @bia' }))

    expect(screen.getByText('Entra um robô na sala?', { selector: 'blockquote p' })).toBeVisible()
    expect(goTo).toHaveBeenCalledWith(X_CREATORS_DESTINATION, 'post:202')
  })

  it('should say why there are no questions', () => {
    renderQuestions(
      buildCreatorsDocument({
        limits: {
          postsSeen: 0,
          notes: null,
          missing: [{ field: 'signals', reason: 'Nenhum vídeo tinha respostas' }],
        },
      }),
    )

    expect(screen.getByText('Nenhum vídeo tinha respostas')).toBeInTheDocument()
  })

  it('should find the topic count recorded with another casing', () => {
    expect(findXCreatorsTopicCountKey('precisa de bot?', indicators.indicators)).toBe(COUNT_KEY)
    expect(findXCreatorsTopicCountKey('Preço', [])).toBe('creators/signals/topic/Pre%C3%A7o/count')
  })
})
