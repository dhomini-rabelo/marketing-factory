import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import type { MarketCompetitorsChapter } from '@/api/models/market-research'
import { COMPETITORS_CHAPTER, PORTUGAL, PORTUGAL_SCOPE } from '@/pages/project-home/__tests__/utils/market-research-fixture'
import { CompetitorsChapter } from '@/pages/project-home/components/chapters/competitors/competitors-chapter'

function renderChapter(chapter: MarketCompetitorsChapter = COMPETITORS_CHAPTER) {
  render(<CompetitorsChapter chapter={chapter} scope={PORTUGAL_SCOPE} homeMarket={PORTUGAL} />)
  return userEvent.setup()
}

function findRow(table: string, name: RegExp) {
  return within(screen.getByRole('region', { name: table })).getByRole('row', { name })
}

describe('ProjectHomePage: Concorrentes chapter', () => {
  it('shows the general parts in order, named after the home market', () => {
    renderChapter()

    expect(screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)).toEqual([
      'Posição de cada um',
      'Mapa de promessas',
      'Presença local: Portugal',
      'Críticas que se repetem',
      'Outras marcas',
    ])
    expect(screen.queryByText(/Brasil/)).not.toBeInTheDocument()
  })

  it('shows the position of each brand and opens its evidences', async () => {
    const user = renderChapter()
    const row = findRow('Posição de cada um', /AgendaJá/)

    await user.click(within(row).getByRole('button', { name: 'detalhe', expanded: false }))

    expect(screen.getByText('AgendaJá funciona sem aplicativo')).toBeInTheDocument()
  })

  it('shows the presence in the home market with its language and currency', () => {
    renderChapter()
    const table = within(screen.getByRole('region', { name: 'Presença local: Portugal' }))

    expect(table.getAllByRole('columnheader').map((header) => header.textContent)).toEqual(
      expect.arrayContaining(['Site em português', 'Preço em EUR', 'Transcrição em português', 'Cliente em Portugal']),
    )
    expect(findRow('Presença local: Portugal', /AgendaJá/)).toHaveTextContent('AgendaJá tem site português')
  })

  it('groups the promises, separates criticisms by market and lists the other brands', () => {
    renderChapter()

    expect(screen.getByRole('region', { name: 'Todas prometem' })).toHaveTextContent('Menos faltas')
    expect(screen.getByRole('group', { name: 'Portugal' })).toHaveTextContent('O suporte demora')
    expect(screen.getByRole('group', { name: 'Exterior' })).toHaveTextContent('A cobrança surpreende')
    expect(findRow('Outras marcas', /Doctoralia/)).toHaveTextContent('aparece em comparativos')
  })

  it('says so when nothing was found', () => {
    renderChapter({ ...COMPETITORS_CHAPTER, profiles: [], promises: [], homePresence: [], criticisms: [], otherBrands: [] })

    expect(screen.getByText('Posição de cada um: não achado nas páginas abertas')).toBeInTheDocument()
    expect(screen.getByText('Presença local: Portugal: não achado nas páginas abertas')).toBeInTheDocument()
    expect(screen.getByText('Outras marcas: não achado nas páginas abertas')).toBeInTheDocument()
  })
})
