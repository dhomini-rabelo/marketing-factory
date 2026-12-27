import type { TiktokPost, TiktokValue } from '@/api/models/tiktok-round-data'
import { describeViews } from '@/pages/channel/tiktok/utils/post-views'
import { describeMissing, isMissing } from '@/pages/channel/tiktok/utils/round-values'

const NO_DATA = 'sem dado'
const NO_CAPTION = 'sem legenda'
const UNCLASSIFIED = 'sem legenda: tema não classificado'
const UNCLASSIFIED_REASON = 'não classificado'
const THEME_FIELD = { title: 'Tema', unclassified: 'tema não classificado' }
const FORMAT_FIELD = { title: 'Formato', unclassified: 'formato não classificado' }
const BOTH_FIELDS = { title: 'Tema e formato', unclassified: 'tema e formato não classificados' }

export function describePostViews(views: TiktokValue): string {
  if (!isMissing(views)) return `${describeViews(views)} views`

  return views.missing.startsWith(NO_DATA) ? views.missing : `${NO_DATA}: ${views.missing}`
}

function describeSheetField(
  field: typeof THEME_FIELD,
  value: TiktokPost['theme'],
): string {
  if (!isMissing(value)) return `${field.title}: ${value.text}`
  if (value.missing.includes(UNCLASSIFIED_REASON)) return field.unclassified

  return `${field.title}: ${describeMissing(value)}`
}

function describeThemeAndFormat({ theme, format }: TiktokPost): string[] {
  if (isMissing(theme) && isMissing(format) && theme.missing === format.missing) {
    return [describeSheetField(BOTH_FIELDS, format)]
  }

  return [describeSheetField(THEME_FIELD, theme), describeSheetField(FORMAT_FIELD, format)]
}

function writeCaption({ caption, hashtags }: TiktokPost): string {
  const text = isMissing(caption) ? '' : caption
  const tags = hashtags.map((hashtag) => `#${hashtag.replace(/^#/, '')}`)

  return [text, ...tags].filter(Boolean).join(' ')
}

export function describePostContent(post: TiktokPost) {
  const { theme, format } = post
  const writtenCaption = writeCaption(post)
  const isUnclassified = !writtenCaption && isMissing(theme)
  const hasHypothesis = !isMissing(theme) || !isMissing(format)
  const fields = isUnclassified
    ? [describeSheetField(FORMAT_FIELD, format)]
    : describeThemeAndFormat(post)
  const sheet = hasHypothesis ? [...fields, 'hipótese'] : fields

  return {
    caption: isUnclassified ? UNCLASSIFIED : writtenCaption || NO_CAPTION,
    sheet: sheet.join(' · '),
  }
}
