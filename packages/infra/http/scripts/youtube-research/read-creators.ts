import type { YoutubeCreator } from '@domain/competitor-analysis'
import type { CreatorTexts } from './curated-data'
import type { ResearchSource } from './research-source'
import type { AccentRestorer } from './restore-accents'
import {
  COUNTRIES,
  CREATOR_TYPES,
  capitalizeSentence,
  emptyToNull,
  toDay,
  toLanguage,
  translateOptional,
} from './values'

type CreatorRow = Pick<YoutubeCreator, 'channelId' | 'name' | 'url' | 'videosOnTopic' | 'viewsOnTopic' | 'fit'> & {
  language: string | null
  country: string | null
  subscribers: number | null
  subscribersChecked: number | null
  typicalViews: number | null
  lastVideoAt: string | null
  type: string | null
  niche: string | null
  reason: string | null
  evidenceUrl: string | null
  commercialNotes: string | null
}

export function readCreators(
  source: ResearchSource,
  accents: AccentRestorer,
  curatedTexts: CreatorTexts,
): YoutubeCreator[] {
  const rows = source.rows<CreatorRow>(`
    SELECT creator.canal_id AS channelId, creator.canal AS name, creator.url, creator.idiomas AS language,
      channel.pais AS country, creator.inscritos AS subscribers,
      creator.inscritos_conferido AS subscribersChecked, median.views_mediana AS typicalViews,
      creator.videos_no_tema AS videosOnTopic, creator.views_soma AS viewsOnTopic,
      creator.ultimo_video_coletado AS lastVideoAt, creator.tipo_criador AS type, creator.nicho AS niche,
      creator.adequacao_cally AS fit, creator.motivo AS reason, creator.evidencia_url AS evidenceUrl,
      creator.canal_sinais_comerciais AS commercialNotes
    FROM v_r_criadores creator
      LEFT JOIN v_criadores channel USING (canal_id)
      LEFT JOIN v_canal_mediana median USING (canal_id)
    ORDER BY creator.adequacao_cally IS NULL, creator.adequacao_cally DESC, creator.views_soma DESC,
      creator.canal_id`)

  return rows.map(({ subscribersChecked, ...creator }) => ({
    ...creator,
    language: toLanguage(creator.language),
    country: translateOptional(COUNTRIES, creator.country),
    subscribers: subscribersChecked === 1 ? emptyToNull(creator.subscribers) : null,
    typicalViews: emptyToNull(creator.typicalViews),
    lastVideoAt: toDay(creator.lastVideoAt),
    type: translateOptional(CREATOR_TYPES, creator.type),
    niche: curatedTexts[creator.channelId]?.niche ?? accents.restoreOptional(creator.niche),
    fit: emptyToNull(creator.fit),
    reason: curatedTexts[creator.channelId]?.reason ?? accents.restoreOptional(creator.reason),
    evidenceUrl: emptyToNull(creator.evidenceUrl),
    commercialNotes: capitalizeSentence(
      curatedTexts[creator.channelId]?.commercialNotes ?? accents.restoreOptional(creator.commercialNotes),
    ),
  }))
}
