import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactElement } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  TiktokCertainty,
  TiktokChapterId,
  type TiktokChapterOpening,
  type TiktokRoundData,
} from '@/api/models/tiktok-round-data'
import { ChapterNav } from '@/layout/components/research/chapter-nav'
import { renderTiktokRound } from '@/pages/channel/tiktok/__tests__/render-tiktok-round'
import { makeTiktokRoundData, makeTiktokWebEvidence } from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import { CustomersSection } from '@/pages/channel/tiktok/components/chapters/customers/customers-section'
import { MarketSection } from '@/pages/channel/tiktok/components/chapters/market/market-section'
import { SummarySection } from '@/pages/channel/tiktok/components/chapters/summary/summary-section'

const CHAPTERS = [
  {
    chapter: 'Mercado',
    Section: MarketSection,
    chapterId: TiktokChapterId.MARKET,
    blockId: 'mercado-detalhes',
    summary: 'Abrir Mercado: quem usa, tamanho, alternativas e regras',
    partIds: ['mercado-uso', 'mercado-tamanho', 'mercado-alternativas', 'mercado-regras'],
    shortcut: 'Tamanho',
  },
  {
    chapter: 'Clientes',
    Section: CustomersSection,
    chapterId: TiktokChapterId.CUSTOMERS,
    blockId: 'clientes-detalhes',
    summary: 'Abrir Clientes: o que querem, do que reclamam, por que trocam e com que palavras',
    partIds: ['clientes-desejos', 'clientes-queixas', 'clientes-trocas', 'clientes-palavras'],
    shortcut: 'Do que reclamam',
  },
]

const OPENING: TiktokChapterOpening = {
  question: 'who buys this?',
  answers: { brazil: 'small teams', abroad: 'sales teams' },
  certainty: TiktokCertainty.MEDIUM,
  certaintyReason: 'two sources',
  unknowns: [],
}

function makeData(overrides: Partial<TiktokRoundData> = {}): Partial<TiktokRoundData> {
  const data = makeTiktokRoundData({ scriptVersion: 2, ...overrides })

  return {
    ...data,
    market: { ...data.market, opening: OPENING },
    customers: { ...data.customers, opening: OPENING },
    ...overrides,
  }
}

function getBlock(blockId: string) {
  return document.getElementById(blockId) as HTMLDetailsElement
}

function renderWithMenu(section: ReactElement, chapterId: string, chapter: string) {
  return renderTiktokRound(
    <>
      <ChapterNav chapters={[{ anchor: chapterId, label: chapter }]} />
      {section}
    </>,
    { data: makeData() },
  )
}

function getMenuButton(chapter: string) {
  return within(screen.getByRole('navigation', { name: 'Capítulos da pesquisa' })).getByRole('button', { name: chapter })
}

beforeEach(() => {
  Element.prototype.scrollIntoView = vi.fn()
})

describe.each(CHAPTERS)('$chapter collapsed', ({ chapter, Section, chapterId, blockId, summary, partIds, shortcut }) => {
  it('keeps the question and the answer in sight and the parts in a closed block', () => {
    renderTiktokRound(<Section />, { data: makeData() })

    const block = getBlock(blockId)
    expect(block.open).toBe(false)
    expect(block.querySelector('summary')).toHaveTextContent(summary)
    expect(screen.getByText('who buys this?').closest('details')).toBeNull()
    expect(screen.getByText('small teams').closest('details')).toBeNull()
    expect(partIds.map((id) => document.getElementById(id)?.closest('details'))).toEqual(partIds.map(() => block))
  })

  it('opens and closes with a click on the summary', async () => {
    renderTiktokRound(<Section />, { data: makeData() })

    await userEvent.click(screen.getByText(summary))
    expect(getBlock(blockId).open).toBe(true)

    await userEvent.click(screen.getByText(summary))
    expect(getBlock(blockId).open).toBe(false)
  })

  it('opens when reached from the menu and stays open when reached again', async () => {
    renderWithMenu(<Section />, chapterId, chapter)

    await userEvent.click(getMenuButton(chapter))
    expect(getBlock(blockId).open).toBe(true)

    await userEvent.click(getMenuButton(chapter))
    expect(getBlock(blockId).open).toBe(true)
  })

  it('opens when reached from a shortcut', async () => {
    renderTiktokRound(<Section />, { data: makeData() })

    await userEvent.click(screen.getByRole('button', { name: shortcut }))

    expect(getBlock(blockId).open).toBe(true)
  })

  it('opens when reached from the chapter button of a conclusion', async () => {
    const data = makeData()
    const [conclusion] = data.summary!.conclusions
    renderTiktokRound(
      <>
        <SummarySection />
        <Section />
      </>,
      {
        data: {
          ...data,
          summary: {
            ...data.summary!,
            conclusions: [{ ...conclusion!, evidences: [{ ...makeTiktokWebEvidence(), chapterId }] }],
          },
        },
      },
    )

    const card = screen.getByRole('button', { name: /evidências/ }).parentElement as HTMLElement
    await userEvent.click(within(card).getByRole('button', { name: chapter }))

    expect(getBlock(blockId).open).toBe(true)
  })

  it('keeps the block when the chapter has no opening', () => {
    const data = makeData()
    renderTiktokRound(<Section />, {
      data: {
        ...data,
        market: { ...data.market!, opening: null },
        customers: { ...data.customers!, opening: null },
      },
    })

    expect(getBlock(blockId).open).toBe(false)
  })

  it('shows the parts with no block in a round without version', () => {
    renderTiktokRound(<Section />)

    expect(getBlock(blockId)).toBeNull()
    expect(screen.queryByText(summary)).not.toBeInTheDocument()
    expect(partIds.map((id) => document.getElementById(id)?.closest('details'))).toEqual(partIds.map(() => null))
  })
})

describe('menu arrival at a chapter', () => {
  it('leaves what was read outside TikTok closed', async () => {
    renderWithMenu(
      <section id={TiktokChapterId.CREATORS}>
        <details id="criadores-fora">
          <summary>outside</summary>
        </details>
      </section>,
      TiktokChapterId.CREATORS,
      'Criadores',
    )

    await userEvent.click(getMenuButton('Criadores'))

    expect(getBlock('criadores-fora').open).toBe(false)
  })
})
