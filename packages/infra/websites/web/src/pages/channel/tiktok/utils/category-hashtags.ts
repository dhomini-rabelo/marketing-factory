import type { CategorySearch, SearchLanguage } from '@/pages/channel/tiktok/utils/category-searches'
import { formatCount } from '@/pages/channel/tiktok/utils/number-format'

export type HashtagCount = { tag: string; videoTotal: number }

export type LanguageHashtags = {
  language: SearchLanguage
  searchTotal: number
  videoTotal: number
  taggedTotal: number
  top: HashtagCount[]
}

const LANGUAGES: SearchLanguage[] = ['português', 'inglês']
const TOP_HASHTAGS = 5

function normalizeTag(tag: string): string {
  return tag.trim().replace(/^#+/, '').toLocaleLowerCase('pt-BR')
}

function listVideoTags(searches: CategorySearch[]): Set<string>[] {
  const videos = new Map<string, Set<string>>()

  for (const search of searches) {
    for (const { post } of search.videos ?? []) {
      videos.set(post.videoId, new Set(post.hashtags.map(normalizeTag).filter(Boolean)))
    }
  }

  return [...videos.values()]
}

function rankHashtags(videoTags: Set<string>[]): HashtagCount[] {
  const totals = new Map<string, number>()

  for (const tag of videoTags.flatMap((tags) => [...tags])) totals.set(tag, (totals.get(tag) ?? 0) + 1)

  return [...totals]
    .map(([tag, videoTotal]) => ({ tag, videoTotal }))
    .sort((left, right) => right.videoTotal - left.videoTotal || left.tag.localeCompare(right.tag, 'pt-BR'))
    .slice(0, TOP_HASHTAGS)
}

export function countCategoryHashtags(searches: CategorySearch[]): LanguageHashtags[] {
  return LANGUAGES.map((language) => {
    const saved = searches.filter((search) => search.language === language && search.videos !== null)
    const videoTags = listVideoTags(saved)

    return {
      language,
      searchTotal: saved.length,
      videoTotal: videoTags.length,
      taggedTotal: videoTags.filter((tags) => tags.size > 0).length,
      top: rankHashtags(videoTags),
    }
  })
}

export function describeMissingHashtags(group: LanguageHashtags): string | null {
  if (group.searchTotal === 0) return `não coletado: nenhuma busca em ${group.language} salva`
  if (group.videoTotal === 0) return `nenhum vídeo achado nas buscas em ${group.language}`
  if (group.taggedTotal === 0) return 'sem dado: nenhuma hashtag nos vídeos achados'

  return null
}

export function describeHashtagShare(videoTotal: number, taggedTotal: number): string {
  if (taggedTotal === 1) return 'no único vídeo com hashtag'

  return `em ${videoTotal} dos ${formatCount(taggedTotal, 'vídeo', 'vídeos')} com hashtag`
}

export function describeSearchesLeftOut(searches: CategorySearch[]): string | null {
  const total = searches.filter((search) => search.language === null && search.videos !== null).length

  if (total === 0) return null

  const subject = formatCount(total, 'busca', 'buscas')
  const verb = total === 1 ? 'fica' : 'ficam'

  return `${subject} com termo diferente do roteiro ${verb} fora destas contagens.`
}
