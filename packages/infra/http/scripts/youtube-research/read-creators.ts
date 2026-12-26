import type { YoutubeCreator } from '@domain/competitor-analysis'
import type { BrandBook } from './brand-book'
import type { CreatorTexts } from './curated-data'
import type { ResearchSource } from './research-source'
import type { AccentRestorer } from './restore-accents'
import { CREATOR_TYPES, emptyToNull, groupBy, toCountry, toDay, toLanguage, translateOptional } from './values'

type CreatorRow = Pick<YoutubeCreator, 'channelId' | 'name' | 'url' | 'videosOnTopic' | 'viewsOnTopic'> & {
  language: string | null
  country: string | null
  subscribers: number | null
  subscribersChecked: number | null
  typicalViews: number | null
  lastVideoAt: string | null
  type: string | null
  niche: string | null
  evidenceUrl: string | null
  commercialNotes: string | null
}

type LanguageRow = { channelId: string; language: string; views: number }

function readMainLanguages(source: ResearchSource) {
  const rows = source.rows<LanguageRow>(`
    SELECT canal_id AS channelId, idioma AS language, views FROM v_r_base
    WHERE autoria = 'terceiro' AND idioma <> ''`)

  return new Map(
    [...groupBy(rows, (row) => row.channelId)].map(([channelId, videos]) => {
      const languages = [...groupBy(videos, (video) => toLanguage(video.language))].map(([, group]) => ({
        language: toLanguage(group[0].language),
        videos: group.length,
        views: group.reduce((total, video) => total + video.views, 0),
      }))
      const [main] = languages.sort((left, right) => right.videos - left.videos || right.views - left.views)

      return [channelId, main.language]
    }),
  )
}

export function readCreators(
  source: ResearchSource,
  accents: AccentRestorer,
  { curatedTexts, brands }: { curatedTexts: CreatorTexts; brands: BrandBook },
): YoutubeCreator[] {
  const mainLanguages = readMainLanguages(source)
  const rows = source.rows<CreatorRow>(`
    SELECT creator.canal_id AS channelId, creator.canal AS name, creator.url, creator.idiomas AS language,
      channel.pais AS country, creator.inscritos AS subscribers,
      creator.inscritos_conferido AS subscribersChecked, median.views_mediana AS typicalViews,
      creator.videos_no_tema AS videosOnTopic, creator.views_soma AS viewsOnTopic,
      creator.ultimo_video_coletado AS lastVideoAt, creator.tipo_criador AS type, creator.nicho AS niche,
      creator.evidencia_url AS evidenceUrl,
      creator.canal_sinais_comerciais AS commercialNotes
    FROM v_r_criadores creator
      LEFT JOIN v_criadores channel USING (canal_id)
      LEFT JOIN v_canal_mediana median USING (canal_id)
    ORDER BY creator.views_soma DESC, creator.canal_id`)

  return rows.map(({ subscribersChecked, ...creator }) => ({
    ...creator,
    language: mainLanguages.get(creator.channelId) ?? toLanguage(creator.language),
    country: toCountry(creator.country),
    subscribers: subscribersChecked === 1 ? emptyToNull(creator.subscribers) : null,
    typicalViews: emptyToNull(creator.typicalViews),
    lastVideoAt: toDay(creator.lastVideoAt),
    type: translateOptional(CREATOR_TYPES, creator.type),
    niche: curatedTexts[creator.channelId]?.niche ?? accents.restoreOptional(creator.niche),
    evidenceUrl: emptyToNull(creator.evidenceUrl),
    commercialNotes: brands.capitalizeSentence(
      curatedTexts[creator.channelId]?.commercialNotes ?? accents.restoreOptional(creator.commercialNotes),
    ),
  }))
}
