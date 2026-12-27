import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { XSearchStatus } from '@/api/models/x-competitor'
import type { XCreatorsDocument, XOutOfFilterPost } from '@/api/models/x-round-document'
import { XCreatorsSearches } from '@/pages/x/components/creators/x-creators-searches'
import { buildCreatorsDocument, renderXSection } from './x-creators-fixtures'

const searches = [
  { query: 'tl;dv', half: 1, status: XSearchStatus.DONE, resultsRead: 12, valid: 3 },
  { query: 'tl;dv', half: 2, status: XSearchStatus.DONE, resultsRead: 8, valid: 2 },
  { query: 'ata de reunião', half: 1, status: XSearchStatus.INTERRUPTED, resultsRead: 4, valid: 1 },
] as const

const outOfFilter = [
  {
    url: 'https://x.com/chaen/status/900',
    publishedAt: '2024-03-19T12:00:00.000Z',
    text: 'Vídeo sobre tl;dv em japonês',
    reason: 'japonês, de 2024',
  } as XOutOfFilterPost,
]

function renderSearches(overrides: Partial<XCreatorsDocument>) {
  const creators = buildCreatorsDocument({
    limits: { postsSeen: 0, notes: null, missing: [] },
    ...overrides,
  })

  return renderXSection(<XCreatorsSearches creators={creators} />)
}

describe('XCreatorsSearches', () => {
  it('should total the finished searches and open each term with both halves', async () => {
    const { user } = renderSearches({ searches: [...searches], outOfFilter })

    expect(screen.getByText('2 buscas feitas, 20 resultados lidos, 5 válidos')).toBeInTheDocument()

    await user.click(screen.getByText('As 3 buscas'))
    const [first, second] = within(
      screen.getByRole('list', { name: 'Termos buscados' }),
    ).getAllByRole('listitem')

    expect(first).toHaveTextContent('tl;dv1º semestre: 12 lidos, 3 válidos')
    expect(first).toHaveTextContent('2º semestre: 8 lidos, 2 válidos')
    expect(second).toHaveTextContent('1º semestre: 4 lidos, 1 válidos (parou antes do fim)')
    expect(second).toHaveTextContent('2º semestre: não feita')
  })

  it('should show the references out of the filter with text, date, reason and link', async () => {
    const { user } = renderSearches({ outOfFilter })

    await user.click(screen.getByText('1 referência fora do filtro'))

    expect(screen.getByText('Estas referências não entram em nenhuma conta')).toBeVisible()
    expect(screen.getByText('Vídeo sobre tl;dv em japonês')).toBeVisible()
    expect(screen.getByText('19/03/2024 · Por que ficou fora: japonês, de 2024')).toBeVisible()
    expect(screen.getByRole('link', { name: 'Abrir no X' })).toHaveAttribute(
      'href',
      'https://x.com/chaen/status/900',
    )
  })

  it('should say why there are no searches and no references', () => {
    renderSearches({
      limits: {
        postsSeen: 0,
        notes: null,
        missing: [{ field: 'searches', reason: 'A busca do X não abriu' }],
      },
    })

    expect(screen.getByText('A busca do X não abriu')).toBeInTheDocument()
    expect(screen.getByText('A coleta não anotou o motivo')).toBeInTheDocument()
  })
})
