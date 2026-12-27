import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { InstagramPlace } from '@domain/competitor-analysis'
import type { SessionBlock } from './read-grok-links'
import { listPostFiles } from './read-post-files'

const PAGE_LOG_FILE = 'paginas.log'
const PAGE_LINE = /^PAGINA (\d+) (\S+)/
const STEP = 2
const SESSION = 1

export function readClaudePages(
  folderPath: string,
  collectionStartedAt: string,
  profiles: NonNullable<SessionBlock['records']>,
): SessionBlock {
  return {
    collectionStartedAt,
    step: STEP,
    session: SESSION,
    readAt: readLatestReading(folderPath),
    pages: readOpenedPages(folderPath),
    records: profiles,
    notMeasured: [],
    notice: null,
    missing: [],
    recordCount: profiles.length,
    end: true,
  }
}

function readOpenedPages(folderPath: string) {
  return readFileSync(join(folderPath, PAGE_LOG_FILE), 'utf8')
    .split('\n')
    .flatMap((line) => {
      const [, number, code] = PAGE_LINE.exec(line) ?? []

      return code
        ? [{ number: Number(number), url: buildPageUrl(code), place: InstagramPlace.INSTAGRAM }]
        : []
    })
}

function buildPageUrl(code: string): string {
  return `https://www.instagram.com/p/${code}/embed/captioned/`
}

function readLatestReading(folderPath: string): string {
  const readings = listPostFiles(folderPath)
    .map((file) => file.lido_em)
    .sort((first, second) => Date.parse(first) - Date.parse(second))

  return readings[readings.length - 1]
}
