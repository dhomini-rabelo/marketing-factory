import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { SearchSnapshotWarningCheck, type SearchSnapshot } from '@/api/models/search-snapshot'
import { getRegion, renderSeoTab } from '@/pages/seo/__tests__/utils/render-seo-tab'
import {
  buildSearchSnapshot,
  buildSnapshotRoutes,
  buildSnapshotSummary,
} from '@/pages/search-performance/__tests__/search-snapshot-fixtures'

const QUERIES_TITLE = 'Consultas quase no top 10 (posição 8 a 20)'
const PAGES_TITLE = 'Páginas quase no top 10 (posição 8 a 20)'
const QUERIES_NOTE = 'A soma das consultas fica abaixo do total porque o Google esconde as consultas raras.'

async function renderSnapshot(snapshot: SearchSnapshot) {
  renderSeoTab({ tab: 'site-no-google', routes: buildSnapshotRoutes([buildSnapshotSummary()], { latest: snapshot }) })
  await getRegion('Site no Google').findByLabelText('Totais do retrato')
}

function renderKeywords(snapshot: SearchSnapshot) {
  renderSeoTab({ tab: 'palavras-chave', routes: buildSnapshotRoutes([buildSnapshotSummary()], { latest: snapshot }) })
}

describe('Site no Google block with a snapshot', () => {
  it('says the indexing was not informed instead of showing the counts', async () => {
    await renderSnapshot(buildSearchSnapshot({ indexing: null }))

    const block = getRegion('Site no Google')

    expect(block.getByText('Indexação não informada')).toBeInTheDocument()
    expect(block.queryByText(/Indexadas/)).not.toBeInTheDocument()
  })

  it('lists the three warnings of the snapshot, naming both properties on the property one', async () => {
    await renderSnapshot(
      buildSearchSnapshot({
        warnings: [
          { check: SearchSnapshotWarningCheck.CTR_MISMATCH, message: 'x', list: 'queries', rows: 3 },
          { check: SearchSnapshotWarningCheck.REASONS_SUM, message: 'x', reasonsSum: 30, notIndexed: 35 },
          {
            check: SearchSnapshotWarningCheck.PROPERTY_CHANGED,
            message: 'x',
            previousProperty: 'https://bancada.app/',
            property: 'sc-domain:bancada.app',
          },
        ],
      }),
    )

    const warnings = within(getRegion('Site no Google').getByRole('list', { name: 'Avisos do retrato' }))

    expect(warnings.getAllByRole('listitem')).toHaveLength(3)
    expect(warnings.getByText(/O CTR de 3 linha\(s\) de consultas não bate/)).toBeInTheDocument()
    expect(warnings.getByText(/Os motivos somam 30 páginas, mas o total de não indexadas é 35/)).toBeInTheDocument()
    expect(
      warnings.getByText(/A propriedade mudou de https:\/\/bancada\.app\/ para sc-domain:bancada\.app/),
    ).toBeInTheDocument()
  })

  it('says there is no query between positions 8 and 20 when the list is empty and the site has impressions', async () => {
    renderKeywords(buildSearchSnapshot({ nearTopTen: { queries: [], pages: [] } }))

    const keywords = getRegion('Palavras-chave')

    expect(await keywords.findByText('Nenhuma consulta entre as posições 8 e 20 neste retrato')).toBeInTheDocument()
    expect(keywords.queryByText(/Sem impressões neste período/)).not.toBeInTheDocument()
  })

  it('says there is no page between positions 8 and 20 when the list is empty and the site has impressions', async () => {
    renderSeoTab({
      tab: 'desempenho',
      routes: buildSnapshotRoutes([buildSnapshotSummary()], {
        latest: buildSearchSnapshot({ nearTopTen: { queries: [], pages: [] } }),
      }),
    })

    expect(
      await getRegion('Desempenho dos posts').findByText('Nenhuma página entre as posições 8 e 20 neste retrato'),
    ).toBeInTheDocument()
  })

  it('shows zeros and the new site guidance when the site has no impressions', async () => {
    await renderSnapshot(
      buildSearchSnapshot({
        totals: { clicks: 0, impressions: 0, ctr: 0, position: 0 },
        queryCount: 0,
        pageCount: 0,
        nearTopTen: { queries: [], pages: [] },
      }),
    )

    const totals = within(getRegion('Site no Google').getByLabelText('Totais do retrato'))

    expect(totals.getAllByText('0')).toHaveLength(2)
    expect(getRegion('Site no Google').getByText(/Em site novo, o que importa primeiro são as páginas indexadas/)).toBeInTheDocument()
  })

  it('shows the hidden-queries note only next to the queries list', async () => {
    renderKeywords(buildSearchSnapshot())

    const queries = getRegion('Palavras-chave')
    const note = await queries.findByText(QUERIES_NOTE)

    expect(screen.getAllByText(QUERIES_NOTE)).toHaveLength(1)
    expect(note.parentElement).toContainElement(queries.getByRole('heading', { name: QUERIES_TITLE }))
    expect(queries.queryByRole('heading', { name: PAGES_TITLE })).not.toBeInTheDocument()

  })

  it('warns that the list was cut at 1.000 rows only on the queries list', async () => {
    renderKeywords(buildSearchSnapshot({ queryCount: 1000 }))

    const queries = getRegion('Palavras-chave')
    const limitNote = await queries.findByText(/O Search Console cortou esta lista em 1\.000 linhas; pode haver consultas fora dela/)

    expect(screen.getAllByText(/cortou esta lista/)).toHaveLength(1)
    expect(limitNote.parentElement).toContainElement(queries.getByRole('heading', { name: QUERIES_TITLE }))
  })
})
