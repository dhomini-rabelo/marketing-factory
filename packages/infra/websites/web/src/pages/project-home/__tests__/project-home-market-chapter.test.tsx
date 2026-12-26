import type { MarketOverviewChapter } from '@/api/models/market-research'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { MARKET_CHAPTER, PORTUGAL_SCOPE } from '@/pages/project-home/__tests__/utils/market-research-fixture'
import { MarketChapter } from '@/pages/project-home/components/chapters/market/market-chapter'

const EMPTY_CHAPTER: MarketOverviewChapter = { ...MARKET_CHAPTER, usage: [], sizes: [], alternatives: [], rules: [] }

function findTable(name: string) {
  return screen.getByRole('region', { name })
}

describe('Início market research: Mercado chapter', () => {
  it('shows the four parts in order', () => {
    render(<MarketChapter chapter={MARKET_CHAPTER} scope={PORTUGAL_SCOPE} />)

    expect(screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)).toEqual([
      'Quem usa',
      'Tamanho e crescimento',
      'No lugar de uma ferramenta',
      'Regras',
    ])
  })

  it('shows the values from the document in each table', () => {
    render(<MarketChapter chapter={MARKET_CHAPTER} scope={PORTUGAL_SCOPE} />)

    const sizes = findTable('Tamanho e crescimento')
    expect(sizes).toHaveTextContent('Agendamento de consultas no mundo')
    expect(sizes).toHaveTextContent('US$ 3,2 bilhões')
    expect(sizes).toHaveTextContent('US$ 9 bilhões em 2030')
    expect(sizes).toHaveTextContent('23% ao ano')
    const alternatives = findTable('No lugar de uma ferramenta')
    expect(alternatives).toHaveTextContent('Agenda em papel')
    expect(alternatives).toHaveTextContent('depende de quem atende')
  })

  it('keeps home market and abroad usage findings in their own columns', () => {
    render(<MarketChapter chapter={MARKET_CHAPTER} scope={PORTUGAL_SCOPE} />)
    const home = screen.getByRole('group', { name: 'Portugal' })
    const abroad = screen.getByRole('group', { name: 'Exterior' })

    expect(within(home).getByText('Clínicas marcam consultas online em Portugal')).toBeInTheDocument()
    expect(within(home).queryByText('Clínicas marcam consultas online no exterior')).not.toBeInTheDocument()
    expect(within(abroad).getByText('Clínicas marcam consultas online no exterior')).toBeInTheDocument()
    expect(within(abroad).queryByText('Clínicas marcam consultas online em Portugal')).not.toBeInTheDocument()
  })

  it('separates the rules by subject and says where each one applies', () => {
    render(<MarketChapter chapter={MARKET_CHAPTER} scope={PORTUGAL_SCOPE} />)

    const productUse = within(findTable('Uso do produto'))
    expect(productUse.getByRole('cell', { name: 'O paciente precisa consentir no uso dos dados' })).toBeInTheDocument()
    expect(productUse.getByRole('cell', { name: 'lei' })).toBeInTheDocument()
    expect(productUse.getByRole('cell', { name: 'Portugal' })).toBeInTheDocument()
    const advertising = within(findTable('Publicidade'))
    expect(advertising.getByRole('cell', { name: 'Conteúdo pago precisa ser identificado' })).toBeInTheDocument()
    expect(advertising.getByRole('cell', { name: 'guia oficial' })).toBeInTheDocument()
    expect(advertising.getByRole('cell', { name: 'Exterior' })).toBeInTheDocument()
  })

  it('opens the evidence of a finding and of a table row with its link', async () => {
    render(<MarketChapter chapter={MARKET_CHAPTER} scope={PORTUGAL_SCOPE} />)
    const home = within(screen.getByRole('group', { name: 'Portugal' }))
    const sizes = within(findTable('Tamanho e crescimento'))

    expect(home.getByText('Panorama das clínicas')).not.toBeVisible()
    await userEvent.click(home.getByText('Clínicas marcam consultas online em Portugal'))
    await userEvent.click(sizes.getByRole('button', { name: 'fonte', expanded: false }))

    expect(home.getByRole('link', { name: 'Panorama das clínicas' })).toBeVisible()
    expect(home.getByRole('link', { name: 'Panorama das clínicas' })).toHaveAttribute('href', 'https://example.com/panorama')
    expect(sizes.getByRole('button', { name: 'fonte' })).toHaveAttribute('aria-expanded', 'true')
    expect(sizes.getByRole('link', { name: 'Booking software after one year' })).toHaveAttribute(
      'href',
      'https://example.com/review',
    )
  })

  it('writes a plain text for each empty list', () => {
    render(<MarketChapter chapter={EMPTY_CHAPTER} scope={PORTUGAL_SCOPE} />)

    expect(screen.getByRole('group', { name: 'Portugal' })).toHaveTextContent('não achado nas páginas abertas')
    expect(screen.getByRole('group', { name: 'Exterior' })).toHaveTextContent('não achado nas páginas abertas')
    expect(screen.getByText('Tamanho e crescimento: não achado nas páginas abertas')).toBeInTheDocument()
    expect(screen.getByText('No lugar de uma ferramenta: não achado nas páginas abertas')).toBeInTheDocument()
    expect(screen.getByText('Uso do produto: não achado nas páginas abertas')).toBeInTheDocument()
    expect(screen.getByText('Publicidade: não achado nas páginas abertas')).toBeInTheDocument()
  })
})
