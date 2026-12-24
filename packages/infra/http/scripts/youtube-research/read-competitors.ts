import type { YoutubeCompetitor, YoutubeOfficialVideo } from '@domain/competitor-analysis'
import type { ReportTexts } from './curated-data'
import type { ResearchSource } from './research-source'
import { BRANDS, BrandKey, emptyToNull, groupBy, toDay } from './values'

type OfficialVideoRow = Omit<YoutubeOfficialVideo, 'isOutlier'> & { brand: string; isOutlier: number | null }

type ChannelRow = Omit<YoutubeCompetitor, 'name' | 'mentions' | 'notes' | 'videos'> & { brand: string }

type MentionsRow = YoutubeCompetitor['mentions'] & { brand: string }

function readOfficialVideos(source: ResearchSource) {
  const rows = source.rows<OfficialVideoRow>(`
    SELECT marca AS brand, video_id AS id, titulo AS title, views, duracao AS durationSeconds,
      publicado_aprox AS publishedAt, vezes_a_mediana AS timesChannelMedian, fora_da_curva AS isOutlier,
      curtidas_por_mil AS likesPerThousandViews
    FROM v_r_oficiais_videos ORDER BY marca, views DESC, video_id`)

  return groupBy(rows, (row) => row.brand)
}

function readMentions(source: ResearchSource) {
  const rows = source.rows<MentionsRow>(`
    SELECT mention.marca AS brand, count(*) AS videos, sum(base.idioma = 'pt') AS portuguese,
      sum(mention.tom = 'positivo') AS positive, sum(mention.tom = 'negativo') AS negative,
      sum(mention.tom = 'misto') AS mixed, sum(mention.tom = 'neutro') AS neutral,
      sum(EXISTS (
        SELECT 1 FROM class_afirmacoes claim
        WHERE claim.video_id = mention.video_id AND claim.marca = mention.marca AND claim.natureza = 'critica'
      )) AS withCriticism
    FROM class_mencoes mention JOIN v_r_base base USING (video_id)
    WHERE base.autoria = 'terceiro' GROUP BY mention.marca`)

  return new Map(rows.map(({ brand, ...mentions }) => [brand, mentions]))
}

function readChannels(source: ResearchSource) {
  const rows = source.rows<ChannelRow>(`
    SELECT marca AS brand, url AS channelUrl, inscritos AS subscribers, videos_na_lista AS videosListed,
      videos_no_sobre AS videosReported, videos_30d AS videosLast30Days, videos_90d AS videosLast90Days,
      videos_365d AS videosLast365Days, views_mediana AS medianViews, views_max AS maxViews,
      duracao_mediana_s AS medianDurationSeconds
    FROM v_canais_oficiais`)

  return new Map(rows.map(({ brand, ...channel }) => [brand, channel]))
}

export function readCompetitors(source: ResearchSource, texts: ReportTexts): YoutubeCompetitor[] {
  const videos = readOfficialVideos(source)
  const mentions = readMentions(source)
  const channels = readChannels(source)

  return (Object.keys(BRANDS) as BrandKey[]).map((brand) => {
    const channel = channels.get(brand)
    const brandMentions = mentions.get(brand)

    if (!channel || !brandMentions) {
      throw new Error(`Concorrente sem canal ou sem menções: ${brand}`)
    }

    return {
      name: BRANDS[brand],
      ...channel,
      mentions: brandMentions,
      notes: texts.brandNotes[brand],
      videos: (videos.get(brand) ?? []).map(({ brand: _brand, ...video }) => ({
        ...video,
        durationSeconds: emptyToNull(video.durationSeconds),
        publishedAt: toDay(video.publishedAt),
        timesChannelMedian: emptyToNull(video.timesChannelMedian),
        isOutlier: video.isOutlier === 1,
        likesPerThousandViews: emptyToNull(video.likesPerThousandViews),
      })),
    }
  })
}
