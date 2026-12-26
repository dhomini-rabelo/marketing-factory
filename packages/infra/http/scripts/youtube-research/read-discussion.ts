import type { YoutubeComment, YoutubeStatement } from '@domain/competitor-analysis'
import type { BrandBook } from './brand-book'
import { commentKey } from './curated-data'
import type { ResearchSource } from './research-source'
import type { AccentRestorer } from './restore-accents'
import { COMMENT_KINDS, STATEMENT_KINDS, emptyToNull, toLanguage, translate } from './values'

type StatementRow = Pick<YoutubeStatement, 'videoId' | 'topic' | 'text' | 'quote'> & {
  brand: string | null
  kind: string
  language: string | null
}

type CommentRow = Pick<YoutubeComment, 'videoId' | 'videoTitle' | 'topic' | 'summary' | 'likes'> & {
  position: number
  brand: string | null
  kind: string
  language: string | null
  original: string | null
}

export function readStatements(
  source: ResearchSource,
  accents: AccentRestorer,
  brands: BrandBook,
): YoutubeStatement[] {
  const rows = source.rows<StatementRow>(`
    SELECT video_id AS videoId, marca AS brand, natureza AS kind, grupo AS topic, idioma AS language,
      afirmacao AS text, trecho AS quote
    FROM v_r_afirmacoes_base WHERE autoria = 'terceiro' ORDER BY marca, natureza, video_id, afirmacao`)

  return rows.map((statement) => ({
    ...statement,
    brand: brands.toBrandName(statement.brand),
    kind: translate(STATEMENT_KINDS, statement.kind),
    language: toLanguage(statement.language),
    text: accents.restore(statement.text),
    quote: emptyToNull(statement.quote),
  }))
}

export function readComments(
  source: ResearchSource,
  accents: AccentRestorer,
  { withoutQuote, brands }: { withoutQuote: Set<string>; brands: BrandBook },
): YoutubeComment[] {
  const rows = source.rows<CommentRow>(`
    SELECT analyzed.video_id AS videoId, analyzed.n AS position, base.titulo AS videoTitle,
      analyzed.marca AS brand, analyzed.natureza AS kind, analyzed.grupo AS topic, analyzed.idioma AS language,
      analyzed.resumo AS summary, analyzed.texto AS original, analyzed.likes
    FROM v_r_comentarios_base analyzed JOIN v_r_base base USING (video_id)
    WHERE analyzed.sobre_o_video = 0 ORDER BY analyzed.likes DESC, analyzed.video_id, analyzed.n`)

  return rows.map(({ position, original, ...comment }) => {
    const namesSomeone = original?.includes('@') || withoutQuote.has(commentKey(comment.videoId, position))

    return {
      ...comment,
      brand: brands.toBrandName(comment.brand),
      kind: translate(COMMENT_KINDS, comment.kind),
      language: toLanguage(comment.language),
      summary: accents.restore(comment.summary),
      quote: namesSomeone ? null : emptyToNull(original),
      likes: emptyToNull(comment.likes),
    }
  })
}
