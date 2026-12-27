import type { InstagramAnswerSources } from '@/api/models/instagram'
import { countPages } from '@/pages/instagram/utils/answer-sources'
import { formatAmount } from '@/pages/instagram/utils/format'

export function describeSample(sources: InstagramAnswerSources): string {
  const parts = [
    { value: sources.posts.length, singular: 'post', plural: 'posts' },
    { value: countPages(sources.facts), singular: 'página', plural: 'páginas' },
    { value: sources.creators.length, singular: 'criador', plural: 'criadores' },
    { value: sources.profiles.length, singular: 'perfil', plural: 'perfis' },
    { value: sources.comments.length, singular: 'comentário', plural: 'comentários' },
  ]
    .filter(({ value }) => value > 0)
    .map(formatAmount)

  if (parts.length < 2) return parts.join('')

  return `${parts.slice(0, -1).join(', ')} e ${parts[parts.length - 1]}`
}
