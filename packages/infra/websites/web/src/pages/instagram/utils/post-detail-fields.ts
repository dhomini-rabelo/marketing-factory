import {
  InstagramTopicOrigin,
  type InstagramMeasuredNumber,
  type InstagramPostDetail,
} from '@/api/models/instagram'
import { describeOption, PRODUCT_MOMENT_LABELS } from './comparison-labels'
import { formatCount, formatDate } from './format'
import {
  describeCaption,
  describeHypothesis,
  describeMeasuredNumber,
  describeMissing,
  describeTimesNormalWithReason,
  describeViewsPerFollowerWithReason,
  hasDivergentViews,
  isVideo,
  LANGUAGE_LABELS,
  showHiddenAccounts,
  TIMES_NORMAL_MARK_LABELS,
  VIEWS_DIVERGENCE_NOTE,
  WORD_BAIT_NOTE,
} from './post-labels'

export type DetailField = {
  label: string
  value: string
  note?: string
}

type FieldValueInput = {
  post: InstagramPostDetail
  field: string
  value: string | number | null
}

type PageFieldsInput = {
  post: InstagramPostDetail
  isCompetitorAccount: boolean
}

type ReadingFieldsInput = {
  post: InstagramPostDetail
  codes: string[]
}

const SPEECH_SAVED_BEFORE_THE_FIELD = 'gravado antes de o app aceitar este campo'
const SPEECH_NOT_DETECTED = 'fala não detectada'

const ORIGIN_DESCRIPTIONS: Record<InstagramTopicOrigin, (source: string) => string> = {
  [InstagramTopicOrigin.HASHTAG]: (source) => `pela hashtag #${source}`,
  [InstagramTopicOrigin.VIDEO_TAB]: (source) => `pela conta @${source}`,
  [InstagramTopicOrigin.TAGGED]: (source) => `nas marcações de ${source}`,
  [InstagramTopicOrigin.WEB_SEARCH]: (source) => `por busca na web: ${source}`,
}

function describeValue({ post, field, value }: FieldValueInput): string {
  if (value === null || value === '') return describeMissing(post.notMeasured[field])
  return typeof value === 'number' ? formatCount(value) : value
}

function describeReadDate(
  { value, readAt }: InstagramMeasuredNumber,
  source: string,
): string | undefined {
  if (value === null || !readAt) return undefined
  return `lido em ${formatDate(readAt)} ${source}`
}

function describeVideoTabNote(post: InstagramPostDetail): string | undefined {
  const { handle } = post.videoTabViews
  const source = handle ? `na aba de vídeos de @${handle}` : 'na aba de vídeos'
  const notes = [
    describeReadDate(post.videoTabViews, source),
    hasDivergentViews(post) ? VIEWS_DIVERGENCE_NOTE : undefined,
  ].filter((note) => note !== undefined)

  return notes.length > 0 ? notes.join('; ') : undefined
}

function describeSpeech(post: InstagramPostDetail): string {
  const { speech } = post.facts
  if (!speech) {
    return describeMissing(post.notMeasured['facts.speech'] ?? SPEECH_SAVED_BEFORE_THE_FIELD)
  }
  return speech.map(({ text }) => text).join(' ') || SPEECH_NOT_DETECTED
}

function describeCaptionField({ post, isCompetitorAccount }: PageFieldsInput): DetailField {
  const caption = isCompetitorAccount
    ? post.facts.caption && showHiddenAccounts(post.facts.caption)
    : describeCaption(post)

  return {
    label: isCompetitorAccount ? 'Legenda' : 'Trecho da legenda',
    value: describeValue({ post, field: 'facts.caption', value: caption }),
  }
}

function describeFoundBy({ topics }: InstagramPostDetail): DetailField {
  const confirmedTopics = topics.filter((topic) => topic.confirmed)
  const origins = confirmedTopics.map(({ origin, source }) => ORIGIN_DESCRIPTIONS[origin](source))
  const reasons = confirmedTopics.map(({ reason }) => reason).filter(Boolean)

  return {
    label: 'Achado por',
    value: [...new Set(origins)].join('; ') || describeMissing(),
    note: [...new Set(reasons)].join('; ') || undefined,
  }
}

function listVideoFields(post: InstagramPostDetail): DetailField[] {
  const { facts, claudeReading } = post
  const duration =
    facts.durationSeconds === null ? null : `${formatCount(Math.round(facts.durationSeconds))} s`

  return [
    {
      label: 'Duração',
      value: describeValue({ post, field: 'facts.durationSeconds', value: duration }),
    },
    {
      label: 'Como começa',
      value: describeValue({ post, field: 'claudeReading.opening', value: claudeReading.opening }),
    },
    {
      label: 'O que acontece no vídeo',
      value: describeValue({ post, field: 'facts.whatHappens', value: facts.whatHappens }),
    },
    {
      label: 'Texto na tela',
      value: describeValue({ post, field: 'facts.screenText', value: facts.screenText }),
    },
    { label: 'O que se diz', value: describeSpeech(post) },
    {
      label: 'Como termina',
      value: describeValue({ post, field: 'facts.ending', value: facts.ending }),
    },
  ]
}

export function listPageFields({ post, isCompetitorAccount }: PageFieldsInput): DetailField[] {
  const { facts, timesNormalMark } = post

  return [
    {
      label: 'Visualizações na página pública (sem login)',
      value: describeMeasuredNumber(post.publicPageViews),
      note: describeReadDate(post.publicPageViews, 'na página pública do post'),
    },
    {
      label: 'Visualizações na aba com login',
      value: describeMeasuredNumber(post.videoTabViews),
      note: describeVideoTabNote(post),
    },
    { label: 'Seguidores', value: describeMeasuredNumber(post.followers) },
    { label: 'Visualizações por seguidor', value: describeViewsPerFollowerWithReason(post) },
    {
      label: 'Vezes o normal (aba com login)',
      value: describeTimesNormalWithReason(post),
      note: timesNormalMark ? TIMES_NORMAL_MARK_LABELS[timesNormalMark] : undefined,
    },
    { label: 'Curtidas', value: describeValue({ post, field: 'facts.likes', value: facts.likes }) },
    {
      label: 'Comentários',
      value: describeValue({ post, field: 'facts.comments', value: facts.comments }),
      note: facts.asksForWordComment ? WORD_BAIT_NOTE : undefined,
    },
    describeCaptionField({ post, isCompetitorAccount }),
    ...(isVideo(post) ? listVideoFields(post) : []),
    {
      label: 'Idioma',
      value: describeValue({
        post,
        field: 'language',
        value: post.language ? LANGUAGE_LABELS[post.language] : null,
      }),
    },
    describeFoundBy(post),
  ]
}

function listClassificationFields(post: InstagramPostDetail): DetailField[] {
  const { productMoment, whoAppears, speechOrText, endingType } = post.claudeReading

  return [
    {
      label: 'Produto no vídeo',
      value: describeValue({
        post,
        field: 'claudeReading.productMoment',
        value: productMoment && PRODUCT_MOMENT_LABELS[productMoment],
      }),
    },
    {
      label: 'Quem aparece',
      value: describeValue({
        post,
        field: 'claudeReading.whoAppears',
        value: whoAppears && describeOption('who-appears', whoAppears),
      }),
    },
    {
      label: 'Fala ou texto',
      value: describeValue({
        post,
        field: 'claudeReading.speechOrText',
        value: speechOrText && describeOption('speech-or-text', speechOrText),
      }),
    },
    {
      label: 'Tipo de final',
      value: describeValue({
        post,
        field: 'claudeReading.endingType',
        value: endingType && describeOption('ending', endingType),
      }),
    },
  ]
}

function describeSubjectsField(post: InstagramPostDetail): DetailField {
  const { narrowSubjects } = post.claudeReading

  return {
    label: 'Assuntos',
    value: describeValue({
      post,
      field: 'claudeReading.narrowSubjects',
      value: narrowSubjects && (narrowSubjects.join('; ') || 'nenhum assunto'),
    }),
  }
}

export function listReadingFields({ post, codes }: ReadingFieldsInput): DetailField[] {
  const { claudeReading } = post

  return [
    {
      label: 'Estrutura do vídeo',
      value: describeValue({
        post,
        field: 'claudeReading.structure',
        value: claudeReading.structure,
      }),
    },
    {
      label: 'Hipótese sobre o desempenho',
      value: describeValue({
        post,
        field: 'claudeReading.whyItWorked',
        value: describeHypothesis(post, codes),
      }),
    },
    {
      label: 'Tipo de abertura',
      value: describeValue({
        post,
        field: 'claudeReading.openingType',
        value: claudeReading.openingType,
      }),
    },
    ...(isVideo(post) ? listClassificationFields(post) : []),
    describeSubjectsField(post),
    {
      label: 'Com que foi comparado',
      value: describeValue({
        post,
        field: 'claudeReading.comparedWith',
        value: claudeReading.comparedWith,
      }),
    },
  ]
}
