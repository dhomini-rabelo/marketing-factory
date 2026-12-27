import {
  InstagramVisualKind,
  type InstagramProductGroup,
  type InstagramTableVisual,
} from '@/api/models/instagram'
import { describeVideos, FEW_POSTS, PRODUCT_MOMENT_LABELS } from './comparison-labels'
import { formatAmount, formatCount, formatRatio } from './format'

const COLUMNS = [
  'Produto no vídeo',
  'Vídeos',
  'Contas',
  'Vezes o normal (marcas)',
  'Comentários por mil visualizações',
  'Comentários que falam da ferramenta',
]

function describeToolShare({ count, read, share }: InstagramProductGroup['toolComments']): string {
  if (share === null) {
    const comments = formatAmount({
      value: read,
      singular: 'comentário lido',
      plural: 'comentários lidos',
    })
    return `não dá para dizer (${comments})`
  }
  return `${Math.round(share * 100)}% (${formatCount(count)} de ${formatCount(read)} lidos)`
}

function describeAverage(value: number | null, videos: number): string {
  if (value === null) return FEW_POSTS
  return `${formatRatio(value)} (${describeVideos(videos)})`
}

function listCells(group: InstagramProductGroup): string[] {
  const { typicalTimesNormal, commentsPerThousandViews } = group

  return [
    PRODUCT_MOMENT_LABELS[group.productMoment],
    formatCount(group.videos.length),
    formatCount(group.accounts),
    describeAverage(typicalTimesNormal, group.comparableVideos),
    describeAverage(commentsPerThousandViews, group.measuredCommentVideos),
    describeToolShare(group.toolComments),
  ]
}

export function buildProductVisual(groups: InstagramProductGroup[]): InstagramTableVisual {
  return {
    kind: InstagramVisualKind.TABLE,
    title: 'Vídeos com e sem o produto',
    note: null,
    columns: COLUMNS.map((label) => ({ label, width: null })),
    rows: groups.map((group) => ({
      id: group.productMoment,
      cells: listCells(group),
      source: null,
    })),
  }
}
