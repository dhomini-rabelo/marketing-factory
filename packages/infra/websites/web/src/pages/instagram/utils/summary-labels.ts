import {
  InstagramCertaintyLevel,
  InstagramExternalMarket,
  type InstagramAnswerSources,
} from '@/api/models/instagram'
import { formatAmount } from '@/pages/instagram/utils/format'

export const ANSWER_MARKET_LABELS: Record<InstagramExternalMarket, string> = {
  [InstagramExternalMarket.BRAZIL]: 'Brasil',
  [InstagramExternalMarket.ABROAD]: 'exterior',
  [InstagramExternalMarket.BOTH]: 'Brasil e exterior',
}

export const CERTAINTY_LABELS: Record<InstagramCertaintyLevel, string> = {
  [InstagramCertaintyLevel.HIGH]: 'certeza alta',
  [InstagramCertaintyLevel.MEDIUM]: 'certeza média',
  [InstagramCertaintyLevel.LOW]: 'certeza baixa',
}

export function describeSample(sources: InstagramAnswerSources): string {
  const parts = [
    { value: sources.posts.length, singular: 'post', plural: 'posts' },
    { value: sources.facts.length, singular: 'página', plural: 'páginas' },
    { value: sources.creators.length, singular: 'criador', plural: 'criadores' },
    { value: sources.profiles.length, singular: 'perfil', plural: 'perfis' },
    { value: sources.comments.length, singular: 'comentário', plural: 'comentários' },
  ]
    .filter(({ value }) => value > 0)
    .map(formatAmount)

  if (parts.length < 2) return parts.join('')

  return `${parts.slice(0, -1).join(', ')} e ${parts[parts.length - 1]}`
}
