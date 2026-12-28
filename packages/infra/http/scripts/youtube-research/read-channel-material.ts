import { ResearchMaterialItem, ResearchMaterialKind } from '@domain/competitor-analysis'
import type { ResearchSource } from './research-source'
import { byResultOrder, firstText, groupByColumn, readTableRows } from './utils/source-rows'
import type { StructuredResearch } from './utils/structured-research'
import { toDetails } from './utils/to-details'
import { channelLink } from './utils/youtube-links'
import { toDay } from './values'

export function readChannelMaterial(
  source: ResearchSource,
  research: StructuredResearch,
): ResearchMaterialItem[] {
  const collected = groupByColumn(readTableRows(source, 'canais'), 'canal_id')
  const classified = groupByColumn(readTableRows(source, 'class_canais'), 'canal_id')
  const channelResults = readTableRows(source, 'resultados_busca')
    .filter((row) => row.tipo === 'canal')
    .sort(byResultOrder)
  const found = groupByColumn(channelResults, 'canal_id')
  const creators = new Set(research.creators.map((creator) => creator.channelId))
  const foundOnly = [...found.keys()].filter((channelId) => !creators.has(channelId))
  const channelIds = new Set([...collected.keys(), ...foundOnly])

  return [...channelIds].sort().map((channelId) => {
    const collectedRows = collected.get(channelId) ?? []
    const results = found.get(channelId) ?? []
    const originRows = collectedRows.length > 0 ? collectedRows : results.slice(0, 1)

    return {
      kind: ResearchMaterialKind.CHANNEL,
      itemKey: channelId,
      title:
        firstText(collectedRows, 'nome') ?? firstText(results, 'canal') ?? firstText(results, 'titulo'),
      link: channelLink(channelId),
      collectedAt: toDay(firstText(collectedRows, 'coletado_em')),
      data: { details: toDetails([...originRows, ...(classified.get(channelId) ?? [])]) },
    }
  })
}
