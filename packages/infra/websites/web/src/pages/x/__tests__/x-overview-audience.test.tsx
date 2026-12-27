import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { type XCompetitor, XStage, XStageStatus, XTool } from '@/api/models/x'
import { type XSignal, XSignalKind, XSignalOrigin } from '@/api/models/x-competitor'
import { buildIndicators, renderXRounds } from '@/pages/x/__tests__/x-render-page'
import {
  buildCompetitor,
  buildIndicator,
  buildRound,
  buildStages,
} from '@/pages/x/__tests__/x-util-fixtures'
import { pickXAudienceTone, XAudienceTone } from '@/pages/x/utils/x-audience'

const TOPICS = ['Preço', 'Bot na reunião', 'Suporte']

function buildSignal(id: string, topic: string): XSignal {
  return {
    id,
    topic,
    kind: XSignalKind.COMPLAINT,
    origin: XSignalOrigin.REPLY,
    quote: `Quote ${id}`,
    quotePt: null,
    language: 'en',
    date: '2026-05-11',
    sourceUrl: `https://x.com/someone/status/${id}`,
    brandReplied: null,
    itemUrl: null,
  }
}

function countIndicator(scope: string, topic: string, value: number) {
  return buildIndicator({ key: `${scope}/signals/topic/${encodeURIComponent(topic)}/count`, value })
}

function accountCounts(name: string, values: number[]) {
  const scope = `competitor/${encodeURIComponent(name)}`
  return TOPICS.map((topic, index) => countIndicator(scope, topic, values[index]))
}

const tldv = buildCompetitor({
  signals: [
    buildSignal('1', ' Preço '),
    buildSignal('2', 'preço'),
    buildSignal('3', 'Bot na reunião'),
  ],
})

const fathom = buildCompetitor({
  name: 'Fathom',
  signals: [
    buildSignal('4', 'Bot na reunião'),
    buildSignal('5', 'Bot na reunião'),
    buildSignal('6', 'Bot na reunião'),
  ],
})

const indicators = [
  ...accountCounts('tl;dv', [2, 1, 0]),
  ...accountCounts('Fathom', [0, 3, 0]),
  ...[2, 4, 0].map((value, index) => countIndicator('all', TOPICS[index], value)),
]

async function renderAudience(competitors: XCompetitor[] = [tldv, fathom]) {
  renderXRounds([buildRound({ competitors, signalTopics: TOPICS })], {
    indicators: buildIndicators({ indicators }),
  })
  return screen.findByRole('region', { name: 'O que o público diz de cada um' })
}

function rowOf(section: HTMLElement, label: string) {
  return within(section).getByRole('rowheader', { name: label }).closest('tr') as HTMLElement
}

function cellsOf(row: HTMLElement) {
  return within(row)
    .getAllByRole('cell')
    .map((cell) => cell.textContent)
}

describe('X overview: what the audience says about each one', () => {
  it('names the block without repeating a title above the audience replies', async () => {
    const section = await renderAudience()

    expect(
      within(section).queryByRole('heading', { name: 'O que o público diz de cada um' }),
    ).not.toBeInTheDocument()
  })

  it('ranks the topics said about the competitors and leads with the most frequent', async () => {
    const section = await renderAudience()
    await within(section).findByRole('table')

    const labels = within(section)
      .getAllByRole('rowheader')
      .map((header) => header.textContent)

    expect(labels).toEqual(['Bot na reunião', 'Preço', 'Total'])
    expect(section).toHaveTextContent('Bot na reunião é o assunto mais frequente: 4 respostas.')
    expect(section).toHaveTextContent('6 respostas · clique num número para ler as frases')
  })

  it('totals each topic and each competitor, counting only replies, never mentions', async () => {
    const mention = { ...buildSignal('9', 'Preço'), origin: XSignalOrigin.MENTION }
    const section = await renderAudience([
      { ...tldv, signals: [...tldv.signals, mention] },
      fathom,
    ])
    await within(section).findByRole('table')

    expect(cellsOf(rowOf(section, 'Preço')).at(-1)).toBe('2')
    expect(cellsOf(rowOf(section, 'Total')).slice(0, 2)).toEqual(['3', '3'])
    expect(cellsOf(rowOf(section, 'Total')).at(-1)).toBe('6')
  })

  it('opens exactly the phrases counted in the cell, whatever the case of the topic', async () => {
    const section = await renderAudience()

    await userEvent.click(
      await within(section).findByRole('button', { name: 'Preço · tl;dv: 2' }),
    )

    const panel = screen.getByRole('dialog', { name: 'Preço · tl;dv' })
    expect(within(panel).getAllByRole('listitem')).toHaveLength(2)
  })

  it('opens a zero and says how many signals were saved about other topics', async () => {
    const section = await renderAudience()

    await userEvent.click(
      await within(section).findByRole('button', { name: 'Preço · Fathom: 0' }),
    )

    expect(screen.getByRole('dialog', { name: 'Preço · Fathom' })).toHaveTextContent(
      'Respostas gravadas: 3, nenhuma sobre este assunto',
    )
  })

  it('keeps a competitor that was not collected out of the columns and names it below', async () => {
    const skipped = buildCompetitor({
      name: 'Otter',
      stages: buildStages(XStageStatus.DONE, {
        [XStage.CONVERSATIONS]: XStageStatus.NOT_STARTED,
        [XStage.MENTIONS]: XStageStatus.NOT_STARTED,
      }),
    })
    const section = await renderAudience([tldv, fathom, skipped])
    await within(section).findByRole('table')

    const cells = cellsOf(rowOf(section, 'Preço'))

    expect(cells).toHaveLength(3)
    expect(within(section).queryByRole('columnheader', { name: /Otter|Grain/ })).not.toBeInTheDocument()
    expect(within(section).getByText(/^Faltam: .*Otter/)).toBeVisible()
    expect(within(section).queryByRole('button', { name: /Otter|Grain/ })).not.toBeInTheDocument()
  })

  it('says nothing was collected while no competitor has its audience read', async () => {
    const section = await renderAudience([])

    expect(await within(section).findByText('Ainda não coletado')).toBeVisible()
    expect(within(section).queryByRole('table')).not.toBeInTheDocument()
  })

  it('says the old sample did not cover the audience', async () => {
    renderXRounds([buildRound({ tool: XTool.CLAUDE_CODE, signalTopics: TOPICS })], {
      indicators: buildIndicators({ indicators: [] }),
    })
    const section = await screen.findByRole('region', { name: 'O que o público diz de cada um' })

    expect(await within(section).findByText('não fazia parte desta leitura')).toBeVisible()
    expect(within(section).queryByText('Ainda não coletado')).not.toBeInTheDocument()
  })

  it('paints each cell relative to the highest one', () => {
    const tones = [4, 3, 2, 1, 0].map((value) => pickXAudienceTone(value, 4))

    expect(tones).toEqual([
      XAudienceTone.STRONG,
      XAudienceTone.STRONG,
      XAudienceTone.MEDIUM,
      XAudienceTone.SOFT,
      XAudienceTone.NONE,
    ])
  })
})
