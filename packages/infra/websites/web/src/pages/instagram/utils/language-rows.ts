import {
  InstagramTone,
  InstagramVideoKind,
  InstagramWhoAppears,
  type InstagramLanguageRow,
  type InstagramLanguageSummary,
} from '@/api/models/instagram'
import { describeOption, describeVideos } from './comparison-labels'
import { formatAmount } from './format'
import { FORMAT_LABELS } from './post-labels'

export const LANGUAGE_KIND_LABELS: Record<InstagramLanguageRow['kind'], string> = {
  format: 'formato',
  tone: 'tom',
  'video-kind': 'tipo de vídeo',
  'who-appears': 'quem aparece',
}

const TONE_LABELS: Record<InstagramTone, string> = {
  [InstagramTone.HUMOR]: 'humor',
  [InstagramTone.DIDACTIC]: 'didático',
  [InstagramTone.COMMERCIAL]: 'comercial',
  [InstagramTone.INSPIRING]: 'inspirador',
  [InstagramTone.OTHER]: 'outro tom',
}

const VIDEO_KIND_LABELS: Record<InstagramVideoKind, string> = {
  [InstagramVideoKind.SKIT]: 'encenação',
  [InstagramVideoKind.TUTORIAL]: 'tutorial',
  [InstagramVideoKind.DEMO]: 'demonstração',
  [InstagramVideoKind.TESTIMONIAL]: 'depoimento',
  [InstagramVideoKind.TALKING_HEAD]: 'pessoa falando para a câmera',
  [InstagramVideoKind.COMPARISON]: 'comparação',
  [InstagramVideoKind.LIST]: 'lista',
  [InstagramVideoKind.OTHER]: 'outro tipo de vídeo',
}

const OPTION_LABELS: Record<InstagramLanguageRow['kind'], Record<string, string>> = {
  format: FORMAT_LABELS,
  tone: TONE_LABELS,
  'video-kind': VIDEO_KIND_LABELS,
  'who-appears': Object.fromEntries(
    Object.values(InstagramWhoAppears).map((value) => [
      value,
      describeOption('who-appears', value),
    ]),
  ),
}

export function describeLanguageOption({ kind, option }: InstagramLanguageRow): string {
  return OPTION_LABELS[kind][option] ?? option
}

export function describeLanguageCount(
  { kind, count }: InstagramLanguageRow,
  { brandPosts, watchedVideos }: InstagramLanguageSummary,
): string {
  if (kind !== 'format') return `${count} de ${describeWatched(watchedVideos)}`
  return `${count} de ${formatAmount({ value: brandPosts, singular: 'post de marca', plural: 'posts de marca' })}`
}

export function describeUnannotatedVideos(watchedVideos: number): string {
  return `${describeWatched(watchedVideos)}, nenhum com tom, tipo de vídeo ou quem aparece anotado.`
}

function describeWatched(count: number): string {
  return `${describeVideos(count)} ${count === 1 ? 'assistido' : 'assistidos'}`
}
