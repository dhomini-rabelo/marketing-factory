import { cpSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createResearchSource, type FixtureMaterial } from '../fixtures/youtube-research-source'
import { buildResearchDocument } from './build-research-document'
import { COMMENTS_WITHOUT_QUOTE_FILE, EXAMPLE_COLLECTION_DIRECTORY } from './curated-data'

const VIDEO_ID = 'classified01'
const CURATED = 'O padeiro da Esquina Azul assa melhor'
const NAMED = '@alguem ouvi o patrocinio da transcricao e que o historico e curto'

describe('buildResearchDocument with withheld comments', () => {
  let directory: string

  beforeEach(() => {
    directory = mkdtempSync(join(tmpdir(), 'youtube-document-'))
    cpSync(EXAMPLE_COLLECTION_DIRECTORY, directory, { recursive: true })
    writeFileSync(
      join(directory, COMMENTS_WITHOUT_QUOTE_FILE),
      JSON.stringify([{ videoId: VIDEO_ID, 'n': 6 }]),
    )
  })

  afterEach(() => {
    rmSync(directory, { recursive: true, force: true })
  })

  function build(material: FixtureMaterial = {}) {
    const path = join(directory, 'collection.sqlite')

    createResearchSource(
      path,
      [
        { videoId: VIDEO_ID, position: 1, text: CURATED.toUpperCase(), likes: 2 },
        { videoId: VIDEO_ID, position: 2, text: 'que aula boa', likes: 1 },
      ],
      undefined,
      {
        comentarios: [
          { video_id: VIDEO_ID, 'n': 5, texto: NAMED },
          { video_id: VIDEO_ID, 'n': 6, texto: CURATED },
        ],
        ...material,
      },
    )

    const { videos, statements, comments } = buildResearchDocument(path, directory)

    return {
      excerpts: videos.map((video) => video.commercialExcerpt),
      statementQuotes: statements.map((statement) => statement.quote),
      commentQuotes: comments.map((comment) => comment.quote),
    }
  }

  it('does not quote the text of a withheld comment', () => {
    expect(build()).toEqual({
      excerpts: [null],
      statementQuotes: [null],
      commentQuotes: [null, 'que aula boa'],
    })
  })

  it('keeps an excerpt that is also in the transcript of the video', () => {
    const transcript = 'patrocinio da transcricao; o historico e curto'

    expect(build({ transcricoes: [{ video_id: VIDEO_ID, status: 'ok', texto: transcript }] })).toMatchObject({
      excerpts: ['patrocinio da transcricao'],
      statementQuotes: ['o historico e curto'],
    })
  })
})
