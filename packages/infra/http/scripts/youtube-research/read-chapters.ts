import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { ChapterId, YoutubeResearchChapters } from '@domain/competitor-analysis'
import { EXAMPLE_COLLECTION_URL } from './curated-data'
import { youtubeResearchChapterSchemas } from '../../src/routes/youtube-research/youtube-research-chapters-schemas'

export const CURATED_CHAPTERS_DIRECTORY = fileURLToPath(new URL('chapters/', EXAMPLE_COLLECTION_URL))

export const CHAPTER_IDS = Object.keys(youtubeResearchChapterSchemas) as ChapterId[]

export function isChapterId(value: string): value is ChapterId {
  return Object.hasOwn(youtubeResearchChapterSchemas, value)
}

function parseJson(file: string, content: string): unknown {
  try {
    return JSON.parse(content)
  } catch (error) {
    throw new Error(`Capítulo inválido: ${file}: JSON malformado: ${(error as Error).message}`)
  }
}

export function readChapter<Id extends ChapterId>(id: Id, path: string): YoutubeResearchChapters[Id] {
  const file = `${id}.json`
  const result = youtubeResearchChapterSchemas[id].safeParse(parseJson(file, readFileSync(path, 'utf8')))

  if (!result.success) {
    const problems = result.error.issues.map(
      (issue) => `${file}, campo ${issue.path.join('.') || '(raiz)'}: ${issue.message}`,
    )

    throw new Error(`Capítulo inválido:\n${problems.join('\n')}`)
  }

  return result.data as YoutubeResearchChapters[Id]
}

export function readChapters(directory = CURATED_CHAPTERS_DIRECTORY): YoutubeResearchChapters {
  const missing = CHAPTER_IDS.filter((id) => !existsSync(join(directory, `${id}.json`)))

  if (missing.length > 0) {
    throw new Error(`Capítulo ausente: ${missing.map((id) => `${id}.json`).join(', ')}`)
  }

  const chapters = CHAPTER_IDS.map((id) => [id, readChapter(id, join(directory, `${id}.json`))])

  return Object.fromEntries(chapters) as YoutubeResearchChapters
}
