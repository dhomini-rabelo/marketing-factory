import { readProfileText } from '@/pages/seo/utils/seo-profile'

const IMAGE_KIND_LABELS: Record<string, string> = {
  'ambiente-de-trabalho': 'ambiente de trabalho',
  'captura-da-plataforma': 'captura da plataforma',
  'pessoas-em-videochamada': 'pessoas em videochamada',
  ilustracao: 'ilustração',
  outro: 'outro',
}

export type CompetitorImageKinds = {
  labels: string[]
  note: string
}

export function readImageKinds(profile: unknown): CompetitorImageKinds | null {
  const labels = readProfileText(profile, 'imageKinds')
    .split(',')
    .map((kind) => kind.trim())
    .filter((kind) => kind !== '')
    .map((kind) => IMAGE_KIND_LABELS[kind] ?? kind)

  if (labels.length === 0) return null
  return { labels, note: readProfileText(profile, 'imageNote') }
}
