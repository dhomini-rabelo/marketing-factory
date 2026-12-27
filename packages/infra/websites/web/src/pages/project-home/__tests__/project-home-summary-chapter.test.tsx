import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import type { MarketSummaryChapter } from '@/api/models/market-research'
import { PORTUGAL_SCOPE, SUMMARY_CHAPTER } from '@/pages/project-home/__tests__/utils/market-research-fixture'
import { SummaryChapter } from '@/pages/project-home/components/chapters/summary/summary-chapter'

function renderChapter(chapter: MarketSummaryChapter = SUMMARY_CHAPTER) {
  render(<SummaryChapter chapter={chapter} scope={PORTUGAL_SCOPE} />)
  return userEvent.setup()
}

describe('ProjectHomePage: Resumo chapter', () => {
  it('shows the opening, the numbered conclusions and the parts in order', () => {
    renderChapter()

    expect(screen.getByText('O que a pesquisa mostra?')).toBeInTheDocument()
    expect(screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)).toEqual([
      'Conclusões',
      'Cruzamento por dor',
      'Espaços',
      'O que foi lido',
    ])
    expect(screen.getByRole('list', { name: 'Conclusões' })).toHaveTextContent('1A marcação ainda passa pelo telefone.')
    expect(screen.queryByText(/Brasil/)).not.toBeInTheDocument()
  })

  it('crosses each pain by market, without the content column of YouTube', async () => {
    const user = renderChapter()
    const table = within(screen.getByRole('region', { name: 'Leitura cruzada Portugal' }))

    expect(table.getAllByRole('columnheader').map((header) => header.textContent)).toEqual([
      'Dor',
      'Cliente diz',
      'Quem promete',
      'Quem é criticado',
      'Fonte',
    ])
    expect(screen.getByText('Exterior: nenhuma leitura cruzada na pesquisa.')).toBeInTheDocument()

    await user.click(table.getByRole('button', { name: 'fonte', expanded: false }))

    expect(screen.getByRole('group', { name: 'Quem promete' })).toHaveTextContent('AgendaJá promete menos faltas')
    expect(screen.getByText('Há dor sem resposta clara.', { exact: false })).toBeInTheDocument()
  })

  it('shows each space with what is missing and the market named after the home country', () => {
    renderChapter()
    const space = screen.getByRole('article', { name: 'Confirmação sem telefonema' })

    expect(space).toHaveTextContent('falta resposta')
    expect(space).toHaveTextContent('Portugal')
    expect(space).toHaveTextContent('Uma fonte só.')
  })

  it('says what was read, with the note, and what was not collected', () => {
    renderChapter()

    expect(screen.getByText(/páginas abertas e/)).toHaveTextContent('27páginas abertas e 24 buscas na web')
    expect(screen.getByText('Parte das páginas foi lida só no resultado de busca.')).toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'Não coletado' })).toHaveTextContent('Preço da Calendly em euros: não está publicado')
  })
})
