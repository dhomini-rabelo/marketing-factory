import type { YoutubeTopicVideo, YoutubeTopics } from '@domain/competitor-analysis'
import type { ResearchSource } from './research-source'
import type { AccentRestorer } from './restore-accents'
import { measurePerformance, PerformanceInput, summarizeTopicVideos } from './topic-performance'
import type { TopicReadings } from './read-topic-readings'
import { VIDEO_TYPES, emptyToNull, toDay, translate } from './values'

const UNKNOWN_CHANNEL = 'Canal não informado'
const MAXIMUM_TEXT = 5000

type ClassifiedRow = {
  id: string
  topicId: string
  firstSecondary: string | null
  secondSecondary: string | null
  language: string
  origin: 'A' | 'B'
}

type RecordRow = {
  id: string
  title: string
  channelName: string | null
  channelId: string | null
  views: number | null
  likes: number | null
  comments: number | null
  durationSeconds: number | null
  publishedOn: string | null
  type: string
  hook: string | null
  summary: string | null
}

type SearchRow = {
  id: string
  title: string
  channelName: string | null
  channelId: string | null
  views: number | null
  durationSeconds: number | null
  publishedAt: string | null
  description: string | null
}

type ChannelListRow = { channelId: string; size: number; medianViews: number }

type CollectedVideo = Omit<
  YoutubeTopicVideo,
  'topicId' | 'secondaryTopicIds' | 'language' | 'subscribers' | keyof ReturnType<typeof measurePerformance>
> & { likes: number | null; comments: number | null }

export type ReadTopicsOptions = {
  referenceDay: string
  curatedSummaries: Record<string, string>
  readings: TopicReadings
}

function hasTopicTables(source: ResearchSource) {
  const tables = source.count(
    `SELECT count(*) FROM sqlite_master WHERE type = 'table' AND name IN ('temas', 'video_temas', 'videos_fora_do_assunto')`,
  )

  return tables === 3 && source.count('SELECT count(*) FROM temas') > 0
}

function toPublishedDay(published: string | null) {
  return published ? `${published.slice(0, 4)}-${published.slice(4, 6)}-${published.slice(6, 8)}` : null
}

function readRecords(
  source: ResearchSource,
  accents: AccentRestorer,
  curatedSummaries: Record<string, string>,
) {
  const rows = source.rows<RecordRow>(`
    SELECT v.video_id AS id, v.titulo AS title, v.canal AS channelName, v.canal_id AS channelId, v.views,
      v.likes, v.n_comentarios AS comments, v.duracao AS durationSeconds, v.publicado AS publishedOn,
      c.tipo AS type, c.gancho AS hook, c.resumo AS summary
    FROM videos v JOIN class_videos c USING (video_id)
    WHERE v.video_id IN (SELECT video_id FROM video_temas WHERE origem = 'A')`)

  return rows.map(({ publishedOn, summary, hook, type, channelName, ...row }): CollectedVideo => {
    const about = emptyToNull(curatedSummaries[row.id] ?? accents.restoreOptional(summary))

    return {
      ...row,
      source: 'record',
      channelName: channelName || UNKNOWN_CHANNEL,
      publishedAt: toPublishedDay(publishedOn),
      isDateApproximate: false,
      type: translate(VIDEO_TYPES, type),
      hook: emptyToNull(accents.restoreOptional(hook)),
      about,
      aboutSource: about ? 'summary' : null,
    }
  })
}

function highestViews(known: number | null, found: number | null) {
  const measured = [known, found].filter((views) => views !== null)

  return measured.length > 0 ? Math.max(...measured) : null
}

function readSearchResults(source: ResearchSource) {
  const rows = source.rows<SearchRow>(`
    SELECT video_id AS id, titulo AS title, canal AS channelName, canal_id AS channelId, views,
      duracao AS durationSeconds, publicado_aprox AS publishedAt, descricao AS description
    FROM resultados_busca
    WHERE tipo = 'video' AND video_id IN (SELECT video_id FROM video_temas WHERE origem = 'B')
    ORDER BY video_id, busca_id, posicao`)
  const listDates = new Map(
    source
      .rows<{ id: string; publishedAt: string }>(`
        SELECT video_id AS id, min(publicado_aprox) AS publishedAt FROM videos_do_canal
        WHERE publicado_aprox IS NOT NULL GROUP BY video_id`)
      .map((row) => [row.id, row.publishedAt]),
  )
  const merged = new Map<string, SearchRow>()

  for (const row of rows) {
    const known = merged.get(row.id)
    const views = highestViews(known?.views ?? null, row.views)

    merged.set(row.id, {
      id: row.id,
      title: known?.title || row.title,
      channelName: known?.channelName || row.channelName,
      channelId: known?.channelId || row.channelId,
      views,
      durationSeconds: known?.durationSeconds ?? row.durationSeconds,
      publishedAt: known?.publishedAt || row.publishedAt,
      description: known?.description || row.description,
    })
  }

  return [...merged.values()].map(({ description, publishedAt, channelName, ...row }): CollectedVideo => {
    const about = emptyToNull(description?.trim().slice(0, MAXIMUM_TEXT))
    const day = toDay(publishedAt || listDates.get(row.id) || null)

    return {
      ...row,
      source: 'search_result',
      channelName: channelName || UNKNOWN_CHANNEL,
      channelId: emptyToNull(row.channelId),
      publishedAt: day,
      isDateApproximate: day !== null,
      likes: null,
      comments: null,
      type: null,
      hook: null,
      about: about ?? null,
      aboutSource: about ? 'description' : null,
    }
  })
}

function readVideos(source: ResearchSource, accents: AccentRestorer, options: ReadTopicsOptions) {
  const collected = [...readRecords(source, accents, options.curatedSummaries), ...readSearchResults(source)]
  const videoById = new Map(collected.map((video) => [`${video.source}:${video.id}`, video]))
  const subscribers = new Map(
    source
      .rows<{ channelId: string; subscribers: number | null }>(
        'SELECT canal_id AS channelId, inscritos AS subscribers FROM v_inscritos',
      )
      .map((row) => [row.channelId, row.subscribers]),
  )
  const channelLists = new Map(
    source
      .rows<ChannelListRow>(
        'SELECT canal_id AS channelId, n_lista AS size, views_mediana AS medianViews FROM v_canal_mediana',
      )
      .map((row) => [row.channelId, row]),
  )
  const classified = source.rows<ClassifiedRow>(`
    SELECT video_id AS id, tema AS topicId, secundario_1 AS firstSecondary, secundario_2 AS secondSecondary,
      idioma AS language, origem AS origin
    FROM video_temas WHERE oficial = 0`)

  const videos = classified.map((row): YoutubeTopicVideo => {
    const video = videoById.get(`${row.origin === 'A' ? 'record' : 'search_result'}:${row.id}`)

    if (!video) {
      throw new Error(`Vídeo classificado sem dados na coleta: ${row.id}. Rode gravar_temas.py de novo`)
    }

    const { likes, comments, ...fields } = video
    const channel = video.channelId ?? ''
    const input: PerformanceInput = {
      views: video.views,
      subscribers: subscribers.get(channel) ?? null,
      publishedAt: video.publishedAt,
      isDateApproximate: video.isDateApproximate,
      channelList: channelLists.get(channel) ?? null,
      likes,
      comments,
    }

    return {
      ...fields,
      topicId: row.topicId,
      secondaryTopicIds: [row.firstSecondary, row.secondSecondary].filter((topicId) => topicId !== null),
      language: row.language === 'pt' || row.language === 'en' ? row.language : 'other',
      subscribers: input.subscribers,
      ...measurePerformance(input, options.referenceDay),
    }
  })

  return videos.sort((left, right) => (right.views ?? -1) - (left.views ?? -1) || left.id.localeCompare(right.id))
}

function countOfficialVideos(source: ResearchSource) {
  const marked = source.count('SELECT count(*) FROM video_temas WHERE oficial = 1')
  const withRecord = source.count(`
    SELECT count(*) FROM class_videos c JOIN videos v USING (video_id)
    WHERE c.no_tema = 1 AND (c.autoria = 'oficial' OR v.canal_id IN (SELECT canal_id FROM oficiais))
      AND c.video_id NOT IN (SELECT video_id FROM video_temas)`)

  return marked + withRecord
}

function checkReadings(videos: YoutubeTopicVideo[], topicIds: Set<string>, readings: TopicReadings) {
  const topicIdByVideoId = new Map(videos.map((video) => [video.id, video.topicId]))

  for (const [topicId, reading] of readings) {
    if (!topicIds.has(topicId)) {
      throw new Error(`Leitura de tema inexistente: ${topicId}`)
    }

    const strangers = reading.videoIds.filter((videoId) => topicIdByVideoId.get(videoId) !== topicId)

    if (strangers.length > 0) {
      throw new Error(`Leitura do tema ${topicId} cita vídeo que não é dele: ${strangers.join(', ')}`)
    }
  }
}

export function readTopics(
  source: ResearchSource,
  accents: AccentRestorer,
  options: ReadTopicsOptions,
): YoutubeTopics | undefined {
  if (!hasTopicTables(source)) {
    return undefined
  }

  const videos = readVideos(source, accents, options)
  const topics = source.rows<{ id: string; name: string; scope: string }>(
    'SELECT id, nome AS name, recorte AS scope FROM temas ORDER BY ordem',
  )

  checkReadings(videos, new Set(topics.map((topic) => topic.id)), options.readings)

  return {
    topics: topics.map((topic) => ({
      ...topic,
      reading: options.readings.get(topic.id) ?? null,
      ...summarizeTopicVideos(videos.filter((video) => video.topicId === topic.id)),
    })),
    videos,
    offTopicVideos: source.count('SELECT count(*) FROM videos_fora_do_assunto'),
    officialVideos: countOfficialVideos(source),
  }
}
