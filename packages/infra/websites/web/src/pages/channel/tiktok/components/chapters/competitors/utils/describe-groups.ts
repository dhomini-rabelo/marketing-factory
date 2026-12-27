import { describeMedian } from '@/pages/channel/tiktok/utils/describe-readings'
import { formatCount } from '@/pages/channel/tiktok/utils/number-format'
import type { PostGroup, PostGroupField } from '@/pages/channel/tiktok/utils/post-groups'
import { compareViews } from '@/pages/channel/tiktok/utils/view-comparison'

export const GROUP_TEXTS: Record<
  PostGroupField,
  { table: string; column: string; subject: string; noun: string; note: string }
> = {
  theme: {
    table: 'Temas dos vídeos',
    column: 'Tema',
    subject: 'O tema',
    noun: 'tema',
    note: 'Tema é uma hipótese pela legenda: ninguém assistiu aos vídeos para confirmar. Poucos vídeos num tema dizem pouco.',
  },
  format: {
    table: 'Formatos dos vídeos',
    column: 'Formato',
    subject: 'O formato',
    noun: 'formato',
    note: 'Formato é uma hipótese pela legenda: ninguém assistiu aos vídeos para confirmar. Poucos vídeos num formato dizem pouco.',
  },
}

export function describeLeadingGroup(groups: PostGroup[], field: PostGroupField): string | null {
  const [leader] = groups
    .filter((group) => group.median !== null)
    .sort((left, right) => (right.median ?? 0) - (left.median ?? 0))

  if (leader === undefined) return null

  const { measuredTotal, withoutViewsTotal } = compareViews(leader.posts)
  const videos = formatCount(measuredTotal, 'vídeo', 'vídeos')
  const basis = withoutViewsTotal > 0 ? `, sobre ${videos} com visualização` : ` em ${videos}`

  return `${GROUP_TEXTS[field].subject} com a maior mediana é “${leader.label}”: ${describeMedian(leader.posts)} visualizações${basis}.`
}

export function describeUnclassified(total: number, field: PostGroupField): string {
  const videos = formatCount(total, 'vídeo', 'vídeos')
  const stayed = total === 1 ? 'ficou' : 'ficaram'

  return `${videos} sem ${GROUP_TEXTS[field].noun} classificado ${stayed} fora da tabela.`
}

export function describeNoGroups(total: number, field: PostGroupField): string {
  const videos = formatCount(total, 'vídeo lido', 'vídeos lidos')
  const read = `${total === 1 ? 'no' : 'nos'} ${videos}`

  return `${GROUP_TEXTS[field].noun} não classificado ${read}`
}
