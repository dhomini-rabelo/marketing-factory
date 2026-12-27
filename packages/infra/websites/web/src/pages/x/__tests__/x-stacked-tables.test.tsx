import { within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { XCoverageStatus, XPostSource } from '@/api/models/x-competitor'
import {
  buildCoverage,
  buildFoundCompetitor,
  buildPost,
  buildPostIndicator,
} from '@/pages/x/__tests__/x-competitor-fixtures'
import { openXCompetitor } from '@/pages/x/__tests__/x-competitor-page'
import { renderXChapter } from '@/pages/x/__tests__/x-render-chapter'
import { buildCompetitor, buildRound } from '@/pages/x/__tests__/x-util-fixtures'
import { XComparison } from '@/pages/x/components/overview/x-comparison'

function expectStackedTable(region: HTMLElement) {
  const [head, body] = Array.from(region.querySelectorAll('table > *'))

  expect(region.querySelector('table')).toHaveClass('max-sm:block', 'max-sm:min-w-0')
  expect(head).toHaveClass('max-sm:sr-only')
  expect(body).toHaveClass('max-sm:block')
}

function expectMobileLabels(row: HTMLElement, labels: string[]) {
  for (const label of labels) {
    expect(within(row).getByText(`${label}:`)).toHaveClass('sm:hidden')
  }
}

describe('tabelas do X no celular', () => {
  it('empilha cada trimestre com o nome de cada dado', async () => {
    const competitor = buildFoundCompetitor({
      coverage: [buildCoverage(1, XCoverageStatus.DONE)],
      posts: [buildPost(1, { source: XPostSource.SEARCH })],
    })
    const { section, user } = await openXCompetitor(competitor, {
      posts: [buildPostIndicator(1, { quarter: 1, quarterRank: 1, interactions: 90 })],
    })
    const region = section('Ritmo no ano').getByRole('region', { name: 'Trimestres' })
    const [, row] = within(region).getAllByRole('row')

    expectStackedTable(region)
    expectMobileLabels(row, ['Busca', 'Mais forte'])
    expect(row).toHaveClass('max-sm:block')
    expect(within(row).getByText('Busca:').parentElement).toHaveClass('max-sm:[&>p]:inline')

    await user.click(within(row).getByRole('button', { name: 'melhores' }))

    expect(row.nextElementSibling).toHaveClass('max-sm:block')
  })

  it('empilha cada empresa da comparação com o nome de cada dado', () => {
    const view = renderXChapter(
      <XComparison />,
      buildRound({ competitors: [buildCompetitor({ name: 'tl;dv' })] }),
    )
    const region = view.getByRole('region', { name: 'Tabela das empresas' })
    const [, row] = within(region).getAllByRole('row')

    expectStackedTable(region)
    expect(row).toHaveClass('max-sm:block')
    expectMobileLabels(row, [
      'Posts por semana',
      'Pessoas ativas',
      'Menções',
      'Principal queixa',
      'Resposta pública',
    ])
  })
})
