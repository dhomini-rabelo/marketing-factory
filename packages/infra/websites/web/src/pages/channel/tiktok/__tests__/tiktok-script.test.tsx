import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ResearchSection } from '@/pages/channel/tiktok/components/research-section'
import { ScriptBlockTable } from '@/pages/channel/tiktok/components/script-block-table'
import { StartOffer } from '@/pages/channel/tiktok/components/start-offer'
import { TopNav } from '@/pages/channel/tiktok/components/top-nav'
import {
  buildBlockScript,
  buildBlockSheets,
  buildResearchScript,
  FIRST_RESEARCH_SCRIPT,
  PAGES_RESEARCH_SCRIPT,
} from '@/pages/channel/tiktok/utils/build-research-script'
import { SCRIPT_BLOCKS } from '@/pages/channel/tiktok/utils/script-blocks'

function renderWithClipboard(ui: Parameters<typeof render>[0]) {
  const user = userEvent.setup()
  const writeText = vi.spyOn(navigator.clipboard, 'writeText')
  render(ui)

  return { user, writeText }
}

describe('StartOffer', () => {
  it('copies the whole script and says which category it was written for', async () => {
    const { user, writeText } = renderWithClipboard(<StartOffer />)

    expect(screen.getByText('Roteiro feito para a categoria de reuniões.')).toBeInTheDocument()

    const button = screen.getByRole('button', { name: 'Copiar o roteiro inteiro (51 itens)' })
    expect(button).not.toHaveClass('bg-brand')

    await user.click(button)

    expect(writeText).toHaveBeenCalledWith(buildResearchScript(PAGES_RESEARCH_SCRIPT))
    expect(screen.getByRole('button', { name: 'Copiado' })).toBeInTheDocument()
  })
})

describe('ScriptBlockTable', () => {
  it('numbers the queries from 1 to 33 across the blocks', () => {
    render(SCRIPT_BLOCKS.map((block) => <ScriptBlockTable key={block.id} block={block} script={FIRST_RESEARCH_SCRIPT} />))

    const numbers = screen
      .getAllByRole('button', { name: /^Modelo da consulta/ })
      .map((button) => Number(button.closest('tr')?.firstElementChild?.textContent))

    expect(numbers).toEqual(Array.from({ length: 33 }, (_, index) => index + 1))
  })

  it('opens a query with its second word, what to write down and the sheets of the block', async () => {
    const block = SCRIPT_BLOCKS[0]!
    const query = block.queries[0]!
    const { user } = renderWithClipboard(<ScriptBlockTable block={block} script={FIRST_RESEARCH_SCRIPT} />)

    await user.click(screen.getByRole('button', { name: `Modelo da consulta ${query.number} de ${block.title}` }))

    const detail = within(screen.getByRole('table')).getByText(/Modelo para preencher/).closest('td')!
    expect(detail).toHaveTextContent(query.fallbackWord!)
    expect(detail).toHaveTextContent(query.note)
    expect(detail.querySelector('pre')?.textContent).toBe(buildBlockSheets(block))
  })

  it('copies the queries of its block', async () => {
    const block = SCRIPT_BLOCKS[1]!
    const { user, writeText } = renderWithClipboard(<ScriptBlockTable block={block} script={FIRST_RESEARCH_SCRIPT} />)

    await user.click(screen.getByRole('button', { name: `Copiar o bloco ${block.title}` }))

    expect(writeText).toHaveBeenCalledWith(buildBlockScript(block))
  })
})

describe('TopNav', () => {
  it('marks the current part and scrolls to the one clicked', async () => {
    const scrollIntoView = vi.fn()
    Element.prototype.scrollIntoView = scrollIntoView
    const { user } = renderWithClipboard(
      <>
        <TopNav
          items={[
            { id: 'first', label: 'Começo' },
            { id: 'second', label: 'Roteiro' },
          ]}
        >
          ainda sem rodada
        </TopNav>
        <ResearchSection id="second" title="Roteiro" />
      </>,
    )

    expect(screen.getByRole('button', { name: 'Começo' })).toHaveAttribute('aria-current', 'true')

    await user.click(screen.getByRole('button', { name: 'Roteiro' }))

    expect(scrollIntoView.mock.contexts).toEqual([screen.getByRole('region', { name: 'Roteiro' })])
  })
})
