import type { MarketCustomersChapter } from '@/api/models/market-research'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { CUSTOMERS_CHAPTER, PORTUGAL_SCOPE } from '@/pages/project-home/__tests__/utils/market-research-fixture'
import { CustomersChapter } from '@/pages/project-home/components/chapters/customers/customers-chapter'

const EMPTY_CHAPTER: MarketCustomersChapter = {
  ...CUSTOMERS_CHAPTER,
  situations: [],
  goals: [],
  barriers: [],
  praises: [],
  stages: [],
  questions: [],
  vocabulary: [],
}

function findColumns(name: string) {
  return screen.getAllByRole('group', { name })
}

describe('Início market research: Clientes chapter', () => {
  it('shows the seven parts in order', () => {
    render(<CustomersChapter chapter={CUSTOMERS_CHAPTER} scope={PORTUGAL_SCOPE} />)

    expect(screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)).toEqual([
      'Quem é',
      'O que quer resolver',
      'O que trava ou faz trocar',
      'O que elogia',
      'Etapa da escolha',
      'Com que palavras',
      'Perguntas sem resposta',
    ])
  })

  it('keeps home market and abroad findings and expressions in their own columns', () => {
    render(<CustomersChapter chapter={CUSTOMERS_CHAPTER} scope={PORTUGAL_SCOPE} />)

    expect(findColumns('Portugal')[0]).toHaveTextContent('Recepção com o telefone ocupado em Portugal')
    expect(findColumns('Exterior')[0]).toHaveTextContent('Recepção com o telefone ocupado no exterior')
    expect(findColumns('Portugal')[5]).toHaveTextContent('marcação online')
    expect(findColumns('Portugal')[5]).toHaveTextContent('Revela: espera marcar sem telefonar')
    expect(findColumns('Exterior')[5]).toHaveTextContent('no-show')
  })

  it('opens the evidence of an expression with its link', async () => {
    render(<CustomersChapter chapter={CUSTOMERS_CHAPTER} scope={PORTUGAL_SCOPE} />)
    const column = findColumns('Portugal')[5]!

    await userEvent.click(within(column).getByText('marcação online'))

    expect(within(column).getByRole('group')).toHaveAttribute('open')
    expect(within(column).getByRole('link')).toHaveAttribute('href', 'https://example.com/panorama')
  })

  it('writes a plain text for each empty list', () => {
    render(<CustomersChapter chapter={EMPTY_CHAPTER} scope={PORTUGAL_SCOPE} />)

    expect(screen.getAllByText('não achado nas páginas abertas')).toHaveLength(14)
  })
})
