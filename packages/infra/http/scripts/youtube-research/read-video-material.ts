import { ResearchMaterialItem, ResearchMaterialKind } from '@domain/competitor-analysis'
import type { ResearchSource } from './research-source'
import { byResultOrder, firstText, groupByColumn, readTableRows, type SourceRow } from './utils/source-rows'
import { documentedVideoIds, type StructuredResearch } from './utils/structured-research'
import { toDetails } from './utils/to-details'
import { videoLink } from './utils/youtube-links'
import { toDay } from './values'

function readExtraTables(source: ResearchSource) {
  const officialThemes = readTableRows(source, 'video_temas').filter((row) => row.oficial === 1)
  const tables = [
    readTableRows(source, 'videos'),
    readTableRows(source, 'class_videos'),
    readTableRows(source, 'class_mencoes'),
    readTableRows(source, 'descartes'),
    readTableRows(source, 'videos_fora_do_assunto'),
    officialThemes,
  ]

  return tables.map((rows) => groupByColumn(rows, 'video_id'))
}

function readSearchResults(source: ResearchSource) {
  const results = readTableRows(source, 'resultados_busca')
    .filter((row) => row.tipo === 'video')
    .sort(byResultOrder)

  return groupByColumn(results, 'video_id')
}

function toItem(videoId: string, rows: SourceRow[], titled: SourceRow[]): ResearchMaterialItem {
  return {
    kind: ResearchMaterialKind.VIDEO,
    itemKey: videoId,
    title: firstText(titled, 'titulo'),
    link: videoLink(videoId),
    collectedAt: toDay(firstText(rows, 'coletado_em')),
    data: { details: toDetails(rows) },
  }
}

export function readVideoMaterial(source: ResearchSource, research: StructuredResearch) {
  const extraTables = readExtraTables(source)
  const listed = groupByColumn(readTableRows(source, 'videos_do_canal'), 'video_id')
  const found = readSearchResults(source)
  const documented = documentedVideoIds(research)
  const videoIds = new Set([...extraTables, listed, found].flatMap((table) => [...table.keys()]))

  return [...videoIds].sort().flatMap((videoId) => {
    const extraRows = extraTables.flatMap((table) => table.get(videoId) ?? [])
    const listRows = listed.get(videoId) ?? []
    const results = found.get(videoId) ?? []
    const outsideRows = listRows.length > 0 ? listRows : results.slice(0, 1)
    const newRows = documented.has(videoId) ? [] : outsideRows
    const rows = extraRows.length > 0 ? extraRows : newRows

    return rows.length > 0 ? [toItem(videoId, rows, [...extraRows, ...listRows, ...results])] : []
  })
}
