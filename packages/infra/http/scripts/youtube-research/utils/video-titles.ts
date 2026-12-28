import type { ResearchSource } from '../research-source'
import { byResultOrder, firstText, groupByColumn, readTableRows } from './source-rows'

export function readVideoTitles(source: ResearchSource) {
  const rows = [
    ...readTableRows(source, 'videos'),
    ...readTableRows(source, 'descartes'),
    ...readTableRows(source, 'videos_do_canal'),
    ...readTableRows(source, 'resultados_busca').sort(byResultOrder),
  ]
  const byVideo = groupByColumn(rows, 'video_id')

  return (videoId: string) => firstText(byVideo.get(videoId) ?? [], 'titulo')
}
