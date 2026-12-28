import { ResearchMaterialItem, ResearchMaterialKind } from '@domain/competitor-analysis'
import { commentKey } from './curated-data'
import type { ResearchSource } from './research-source'
import { groupByColumn, readTableRows, type SourceRow } from './utils/source-rows'
import { statementKey } from './utils/statement-key'
import type { StructuredResearch } from './utils/structured-research'
import { NAMES_SOMEONE_PATTERN } from './utils/text-material-rules'
import { toDetails } from './utils/to-details'
import type { CopyWithholding } from './utils/withheld-copies'
import { readVideoTitles } from './utils/video-titles'
import { videoLink } from './utils/youtube-links'
import { emptyToNull, groupBy } from './values'

type VideoFields = (videoId: string) => Pick<ResearchMaterialItem, 'title' | 'link' | 'collectedAt'>

function isWithheld(comment: SourceRow, withoutQuote: Set<string>) {
  const namesSomeone = NAMES_SOMEONE_PATTERN.test(String(comment.texto ?? ''))

  return namesSomeone || withoutQuote.has(commentKey(String(comment.video_id), Number(comment.n)))
}

export function readWithheldComments(source: ResearchSource, withoutQuote: Set<string>) {
  return readTableRows(source, 'comentarios').filter((row) => isWithheld(row, withoutQuote))
}

function toSegments(segments: string | number | null) {
  const pairs = segments ? (JSON.parse(String(segments)) as [number, string][]) : []

  return pairs.map(([startSeconds, text]) => ({ startSeconds, text }))
}

function readTranscripts(source: ResearchSource, toVideoFields: VideoFields): ResearchMaterialItem[] {
  return readTableRows(source, 'transcricoes').flatMap((row) => {
    const videoId = String(row.video_id)
    const segments = toSegments(row.segmentos)
    const item: ResearchMaterialItem = {
      ...toVideoFields(videoId),
      kind: ResearchMaterialKind.TRANSCRIPT,
      itemKey: videoId,
      data: {
        language: row.idioma ? String(row.idioma) : null,
        origin: row.origem ? String(row.origem) : null,
        segments,
      },
    }

    return segments.length > 0 ? [item] : []
  })
}

function toComment(row: SourceRow) {
  return {
    position: Number(row.n),
    text: String(row.texto ?? ''),
    likes: row.likes === null ? null : Number(row.likes),
    isReply: row.eh_resposta === 1,
    isFromChannelOwner: row.do_dono_do_canal === 1,
    publishedAt: row.publicado ? String(row.publicado) : null,
  }
}

function readUnquotedComments(source: ResearchSource, research: StructuredResearch) {
  const quoted = new Set(research.comments.map(({ videoId, quote }) => JSON.stringify([videoId, quote])))

  return readTableRows(source, 'comentarios').filter(
    (row) => !quoted.has(JSON.stringify([row.video_id, emptyToNull(row.texto) ?? ''])),
  )
}

function toCommentItems(rows: SourceRow[], toVideoFields: VideoFields): ResearchMaterialItem[] {
  return [...groupByColumn(rows, 'video_id')].map(([videoId, videoRows]) => ({
    ...toVideoFields(videoId),
    kind: ResearchMaterialKind.COMMENTS,
    itemKey: videoId,
    data: { comments: videoRows.map(toComment).sort((left, right) => left.position - right.position) },
  }))
}

function toReadingItems(
  readings: Map<string, SourceRow[]>,
  toVideoFields: VideoFields,
): ResearchMaterialItem[] {
  return [...readings].map(([itemKey, rows]) => ({
    ...toVideoFields(String(rows[0].video_id)),
    kind: ResearchMaterialKind.READING,
    itemKey,
    data: { details: toDetails(rows) },
  }))
}

function readStatementReadings(source: ResearchSource, copies: CopyWithholding) {
  const identify = (row: SourceRow) =>
    JSON.stringify([row.video_id, row.natureza, row.afirmacao, row.trecho])
  const documented = new Set(
    source
      .rows<SourceRow>(
        `SELECT video_id, natureza, afirmacao, trecho FROM v_r_afirmacoes_base WHERE autoria = 'terceiro'`,
      )
      .map(identify),
  )
  const outside = readTableRows(source, 'class_afirmacoes').filter((row) => !documented.has(identify(row)))

  return groupBy(copies.dropCopies(outside), statementKey)
}

type ReadingOptions = { source: ResearchSource; withoutQuote: Set<string>; copies: CopyWithholding }

function readCommentReadings({ source, withoutQuote, copies }: ReadingOptions) {
  const identify = (row: SourceRow) => commentKey(String(row.video_id), Number(row.n))
  const documented = new Set(
    source
      .rows<SourceRow>('SELECT video_id, n FROM v_r_comentarios_base WHERE sobre_o_video = 0')
      .map(identify),
  )
  const texts = new Map(readTableRows(source, 'comentarios').map((row) => [identify(row), row.texto]))
  const outside = readTableRows(source, 'class_comentarios').filter((row) => {
    const comment = { ...row, texto: texts.get(identify(row)) ?? null }

    return !documented.has(identify(row)) && !isWithheld(comment, withoutQuote)
  })

  return groupBy(copies.blankCopies(outside), (row) => `comment:${identify(row)}`)
}

export function readTextMaterial({
  source,
  research,
  withoutQuote,
  copies,
}: ReadingOptions & { research: StructuredResearch }) {
  const titleOf = readVideoTitles(source)
  const toVideoFields: VideoFields = (videoId) => ({
    title: titleOf(videoId),
    link: videoLink(videoId),
    collectedAt: null,
  })
  const unquoted = readUnquotedComments(source, research)
  const kept = unquoted.filter(
    (row) => !isWithheld(row, withoutQuote) && !copies.repeatsComment(String(row.video_id), row.texto),
  )
  const readings = new Map([
    ...readStatementReadings(source, copies),
    ...readCommentReadings({ source, withoutQuote, copies }),
  ])

  return {
    items: [
      ...readTranscripts(source, toVideoFields),
      ...toCommentItems(kept, toVideoFields),
      ...toReadingItems(readings, toVideoFields),
    ],
    withheldComments: unquoted.length - kept.length,
  }
}
