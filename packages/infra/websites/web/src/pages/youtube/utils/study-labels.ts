import type {
  ContentChapter,
  ChannelChapter,
} from '@/api/models/youtube-research-chapters'

export const FOR_BUSINESSES_LABELS: Record<ChannelChapter['cases'][number]['forBusinesses'], string> = {
  yes: 'sim',
  no: 'não',
  unstated: 'não informado',
}

export const THEME_DIRECTION_LABELS: Record<NonNullable<ContentChapter['themes']>[number]['direction'], string> = {
  growing: 'em alta',
  falling: 'em queda',
  saturated: 'saturado',
  unclear: 'sem direção clara',
}
