import type {
  CompetitorsChapter,
  ContentChapter,
  ChannelChapter,
  EvidenceMarket,
  OpportunitiesChapter,
  StudyMarket,
} from '@/api/models/youtube-research-chapters'
import { UNSTATED_MARKET_LABEL } from '@/layout/utils/research/research-labels'

export const STUDY_MARKETS: StudyMarket[] = ['brazil', 'abroad']

export const MARKET_LABELS: Record<StudyMarket, string> = { brazil: 'Brasil', abroad: 'Exterior' }

export const EVIDENCE_MARKET_LABELS: Record<EvidenceMarket, string> = { ...MARKET_LABELS, unstated: UNSTATED_MARKET_LABEL }

export const PROMISE_REACH_TITLES: Record<CompetitorsChapter['promises'][number]['reach'], string> = {
  all: 'Todas prometem',
  several: 'Várias prometem',
  one: 'Só uma promete',
  none: 'Nenhuma promete',
}

export const FOR_BUSINESSES_LABELS: Record<ChannelChapter['cases'][number]['forBusinesses'], string> = {
  yes: 'sim',
  no: 'não',
  unstated: 'não informado',
}

export const THEME_DIRECTION_LABELS: Record<ContentChapter['themes'][number]['direction'], string> = {
  growing: 'em alta',
  falling: 'em queda',
  saturated: 'saturado',
  unclear: 'sem direção clara',
}

export const SPACE_MISSING_LABELS: Record<OpportunitiesChapter['spaces'][number]['missing'], string> = {
  promise: 'falta promessa',
  content: 'falta conteúdo',
  answer: 'falta resposta',
}
