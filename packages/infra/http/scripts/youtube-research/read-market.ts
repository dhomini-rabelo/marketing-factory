import type { YoutubeSearch, YoutubeVideoTypeStats } from '@domain/competitor-analysis'
import type { BrandBook } from './brand-book'
import type { ResearchSource } from './research-source'
import {
  OCCUPANTS,
  VIDEO_TYPES,
  emptyToNull,
  groupBy,
  median,
  toLanguage,
  translate,
  videoIdOf,
} from './values'

type TypedVideoRow = {
  type: string
  language: 'pt' | 'en'
  views: number
  publishedAt: string | null
  timesChannelMedian: number | null
}

type SearchRow = {
  searchId: number
  term: string
  language: string | null
  filter: string | null
  position: number
  url: string
  title: string
  channelName: string
  views: number | null
  occupant: string
  officialBrand: string | null
}

type SuggestionRow = { term: string; language: string; item: string }

export function readVideoTypes(source: ResearchSource, recentSince: string): YoutubeVideoTypeStats[] {
  const rows = source.rows<TypedVideoRow>(`
    SELECT tipo AS type, idioma AS language, views, data AS publishedAt, vezes_a_mediana AS timesChannelMedian
    FROM v_r_base WHERE autoria = 'terceiro' AND idioma IN ('pt', 'en')`)

  const typed = rows.map((row) => ({ ...row, type: translate(VIDEO_TYPES, row.type) }))

  const stats = [...groupBy(typed, (row) => `${row.type}|${row.language}`).values()].map((group) => {
    const recent = group.filter((row) => (row.publishedAt ?? '') >= recentSince)
    const times = recent.map((row) => row.timesChannelMedian).filter((value) => value !== null)

    return {
      type: group[0].type,
      language: group[0].language,
      videos: group.length,
      medianViews: median(group.map((row) => row.views)) ?? 0,
      recentVideos: recent.length,
      recentMedianViews: median(recent.map((row) => row.views)),
      recentTimesChannelMedian: median(times),
      recentTimesSample: times.length,
    }
  })

  return stats.sort(
    (left, right) =>
      right.language.localeCompare(left.language) ||
      right.videos - left.videos ||
      left.type.localeCompare(right.type),
  )
}

export function readSearches(source: ResearchSource, brands: BrandBook): YoutubeSearch[] {
  const rows = source.rows<SearchRow>(`
    SELECT busca_id AS searchId, termo AS term, idioma AS language, filtro AS filter, posicao AS position,
      url, titulo AS title, canal AS channelName, views, ocupante AS occupant, marca_oficial AS officialBrand
    FROM v_busca_top5 WHERE tipo = 'video' ORDER BY busca_id, posicao`)

  return [...groupBy(rows, (row) => String(row.searchId)).values()].map((results) => ({
    term: results[0].term,
    language: toLanguage(results[0].language),
    filter: emptyToNull(results[0].filter),
    results: results.map((result) => ({
      position: result.position,
      videoId: videoIdOf(result.url),
      title: result.title,
      channelName: result.channelName,
      views: emptyToNull(result.views),
      occupant: translate(OCCUPANTS, result.occupant),
      officialBrand: brands.toBrandName(result.officialBrand),
    })),
  }))
}

export function readSuggestions(source: ResearchSource) {
  const rows = source.rows<SuggestionRow>(`
    SELECT termo AS term, idioma AS language, sugestao AS item
    FROM sugestoes ORDER BY idioma DESC, termo, posicao`)

  return [...groupBy(rows, (row) => `${row.language}|${row.term}`).values()].map((group) => ({
    term: group[0].term,
    language: toLanguage(group[0].language),
    items: group.map((row) => row.item),
  }))
}
