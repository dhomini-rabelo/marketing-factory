import type { TiktokPost, TiktokValue } from '@/api/models/tiktok-round-data'
import { describeViews } from '@/pages/channel/tiktok/utils/post-views'
import { describeMissing, isMissing } from '@/pages/channel/tiktok/utils/round-values'

const NO_DATA = 'sem dado'
const NO_CAPTION = 'sem legenda'
const UNCLASSIFIED = 'sem legenda: tema não classificado'

export function describePostViews(views: TiktokValue): string {
  if (!isMissing(views)) return `${describeViews(views)} views`

  return views.missing.startsWith(NO_DATA) ? views.missing : `${NO_DATA}: ${views.missing}`
}

function describeHypothesis(value: TiktokPost['theme']): string {
  return isMissing(value) ? describeMissing(value) : value.text
}

export function describePostContent({ caption, theme, format }: TiktokPost) {
  const writtenCaption = isMissing(caption) ? '' : caption
  const isUnclassified = !writtenCaption && isMissing(theme)
  const hasHypothesis = !isMissing(theme) || !isMissing(format)
  const sheet = [
    isUnclassified ? null : `Tema: ${describeHypothesis(theme)}`,
    `Formato: ${describeHypothesis(format)}`,
    hasHypothesis ? 'hipótese' : null,
  ]

  return {
    caption: isUnclassified ? UNCLASSIFIED : writtenCaption || NO_CAPTION,
    sheet: sheet.filter(Boolean).join(' · '),
  }
}
