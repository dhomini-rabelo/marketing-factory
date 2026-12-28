import { ResearchMaterialItem, ResearchMaterialKind } from '@domain/competitor-analysis'
import type { ResearchSource } from './research-source'
import { byResultOrder, firstText, groupByColumn, readTableRows } from './utils/source-rows'
import { toDetails } from './utils/to-details'
import { toDay } from './values'

export function readSearchMaterial(source: ResearchSource): ResearchMaterialItem[] {
  const results = groupByColumn(readTableRows(source, 'resultados_busca'), 'busca_id')

  return readTableRows(source, 'buscas').map((search) => {
    const searchId = String(search.id)
    const resultDetails = (results.get(searchId) ?? [])
      .sort(byResultOrder)
      .map((result) => ({ label: String(result.posicao), value: JSON.stringify(result) }))

    return {
      kind: ResearchMaterialKind.SEARCH,
      itemKey: searchId,
      title: firstText([search], 'termo'),
      link: null,
      collectedAt: toDay(firstText([search], 'em')),
      data: { details: [...toDetails([search]), ...resultDetails] },
    }
  })
}
