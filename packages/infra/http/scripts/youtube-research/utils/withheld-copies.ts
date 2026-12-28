import type { ResearchSource } from '../research-source'
import { groupBy } from '../values'
import { normalizeText } from './normalize-text'
import { readTableRows, type SourceRow } from './source-rows'
import {
  COMMENT_COPY_COLUMNS,
  LITERAL_COPY_COLUMNS,
  MIN_COPIED_WORDS,
  MIN_COPY_LENGTH,
} from './text-material-rules'

type VideoText = { videoId: string; text: string | number | null }

function groupByVideo(texts: VideoText[]) {
  const filled = texts
    .map(({ videoId, text }) => ({ videoId, text: normalizeText(String(text ?? '')) }))
    .filter(({ text }) => text !== '')

  return groupBy(filled, ({ videoId }) => videoId)
}

function readPublicTexts(source: ResearchSource): VideoText[] {
  const fromVideos = readTableRows(source, 'videos').flatMap((row) => {
    const tags = JSON.parse(String(row.tags || '[]')) as string[]
    const texts = [row.titulo, row.descricao, ...tags]

    return texts.map((text) => ({ videoId: String(row.video_id), text }))
  })
  const fromTranscripts = readTableRows(source, 'transcricoes').map((row) => ({
    videoId: String(row.video_id),
    text: row.texto,
  }))

  return [...fromVideos, ...fromTranscripts]
}

export function createCopyWithholding(source: ResearchSource, withheldComments: SourceRow[]) {
  const publicTexts = groupByVideo(readPublicTexts(source))
  const commentTexts = groupByVideo(
    withheldComments.map((row) => ({ videoId: String(row.video_id), text: row.texto })),
  )
  let withheld = 0

  function isPublic(videoId: string, text: string) {
    return (publicTexts.get(videoId) ?? []).some((candidate) => candidate.text.includes(text))
  }

  function isCopy(videoId: string, column: string, value: SourceRow[string] | undefined) {
    const text = normalizeText(String(value ?? ''))

    if (text === '') {
      return false
    }

    const isLongEnough =
      LITERAL_COPY_COLUMNS.includes(column) || text.split(' ').length >= MIN_COPIED_WORDS

    return (commentTexts.get(videoId) ?? []).some((comment) => {
      const isExcerpt = isLongEnough && text.length >= MIN_COPY_LENGTH && comment.text.includes(text)
      const isFromComment = (text === comment.text || isExcerpt) && !isPublic(videoId, text)
      const quotesComment = comment.text.length >= MIN_COPY_LENGTH && text.includes(comment.text)

      return isFromComment || (quotesComment && !isPublic(videoId, comment.text))
    })
  }

  function copiedColumns(row: SourceRow) {
    return COMMENT_COPY_COLUMNS.filter((column) => isCopy(String(row.video_id), column, row[column]))
  }

  return {
    dropCopies(rows: SourceRow[]) {
      const kept = rows.filter((row) => copiedColumns(row).length === 0)
      withheld += rows.length - kept.length

      return kept
    },
    blankCopies(rows: SourceRow[]) {
      return rows.map((row) => {
        const copied = copiedColumns(row)
        withheld += copied.length

        return { ...row, ...Object.fromEntries(copied.map((column) => [column, null])) }
      })
    },
    count: () => withheld,
  }
}

export type CopyWithholding = ReturnType<typeof createCopyWithholding>
