import type { MarketCompetitorsChapter } from '@/api/models/market-research'

type ProfileField = Exclude<keyof MarketCompetitorsChapter['profiles'][number], 'brand'>

export const PROFILE_FIELDS: { key: ProfileField; label: string }[] = [
  { key: 'promise', label: 'Promessa' },
  { key: 'audience', label: 'Para quem' },
  { key: 'highlights', label: 'O que destaca' },
  { key: 'proof', label: 'Prova que mostra' },
  { key: 'callToAction', label: 'Chamada para ação' },
  { key: 'changes', label: 'O que mudou' },
  { key: 'difference', label: 'No que se diferencia' },
  { key: 'pricing', label: 'Preço' },
]
