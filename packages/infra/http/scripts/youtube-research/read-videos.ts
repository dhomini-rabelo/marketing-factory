import type { YoutubeThirdPartyVideo } from '@domain/competitor-analysis'
import type { BrandBook } from './brand-book'
import type { VideoCorrections } from './curated-data'
import type { ResearchSource } from './research-source'
import type { AccentRestorer } from './restore-accents'
import {
  BASES,
  COMMERCIAL_SIGNALS,
  TONES,
  VIDEO_TYPES,
  emptyToNull,
  groupBy,
  toDay,
  toLanguage,
  translate,
} from './values'

type MentionRow = { videoId: string; brand: string; tone: string; verdict: string | null }

type VideoRow = Pick<YoutubeThirdPartyVideo, 'id' | 'title' | 'channelId' | 'channelName' | 'views'> & {
  publishedAt: string | null
  language: string | null
  type: string
  mainBrand: string | null
  commercialSignal: string
  commercialExcerpt: string | null
  timesChannelMedian: number | null
  basis: string
  summary: string | null
}

function readTones(source: ResearchSource) {
  const rows = source.rows<MentionRow>(`
    SELECT video_id AS videoId, marca AS brand, tom AS tone, veredito AS verdict
    FROM class_mencoes ORDER BY video_id, marca`)

  return groupBy(rows, (row) => row.videoId)
}

export function readVideos(
  source: ResearchSource,
  accents: AccentRestorer,
  {
    curatedSummaries,
    corrections,
    brands,
  }: { curatedSummaries: Record<string, string>; corrections: VideoCorrections; brands: BrandBook },
): YoutubeThirdPartyVideo[] {
  const tones = readTones(source)
  const rows = source.rows<VideoRow>(`
    SELECT base.video_id AS id, base.titulo AS title, base.canal_id AS channelId, base.canal AS channelName,
      base.views, base.data AS publishedAt, base.idioma AS language, base.tipo AS type,
      base.marca_principal AS mainBrand, base.sinal_comercial AS commercialSignal,
      base.sinal_trecho AS commercialExcerpt, base.vezes_a_mediana AS timesChannelMedian,
      class.base AS basis, class.resumo AS summary
    FROM v_r_base base JOIN class_videos class USING (video_id)
    WHERE base.autoria = 'terceiro' ORDER BY base.views DESC, base.video_id`)

  return rows.map((video) => ({
    ...video,
    publishedAt: toDay(video.publishedAt),
    language: toLanguage(video.language),
    type: translate(VIDEO_TYPES, video.type),
    mainBrand: brands.toBrandName(video.mainBrand),
    commercialSignal: translate(COMMERCIAL_SIGNALS, video.commercialSignal),
    commercialExcerpt: emptyToNull(video.commercialExcerpt),
    timesChannelMedian: emptyToNull(video.timesChannelMedian),
    basis: translate(BASES, video.basis, 'Base desconhecida'),
    summary: curatedSummaries[video.id] ?? accents.restoreOptional(video.summary),
    brands: (tones.get(video.id) ?? []).map((mention) => ({
      name: brands.toBrandName(mention.brand) ?? mention.brand,
      tone: translate(TONES, mention.tone),
      verdict: accents.restoreOptional(mention.verdict),
    })),
    ...corrections[video.id],
  }))
}
