import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { YoutubeCreator, YoutubeThirdPartyVideo } from '@domain/competitor-analysis'
import { readProjectSettings } from './project-settings'

export const EXAMPLE_COLLECTION_DIRECTORY = fileURLToPath(
  new URL('../../../../../docs/pesquisa-youtube/exemplo-cally/', import.meta.url),
)

export const COMMENTS_WITHOUT_QUOTE_FILE = 'comments-without-quote.json'

type CommentKey = { videoId: string; n: number }

export type CreatorTexts = Record<string, Partial<Pick<YoutubeCreator, 'niche' | 'commercialNotes'>>>

export type VideoCorrections = Record<
  string,
  Partial<Pick<YoutubeThirdPartyVideo, 'commercialSignal' | 'commercialExcerpt' | 'mainBrand' | 'sponsor'>>
>

function readOptionalData<Content>(directory: string, file: string, empty: Content): Content {
  const path = join(directory, file)

  return existsSync(path) ? (JSON.parse(readFileSync(path, 'utf8')) as Content) : empty
}

export function commentKey(videoId: string, position: number) {
  return `${videoId}:${position}`
}

export function readHomeMarket(directory = EXAMPLE_COLLECTION_DIRECTORY) {
  return readProjectSettings(directory).homeMarket
}

export function readCreatorTexts(directory: string) {
  return readOptionalData<CreatorTexts>(directory, 'creator-texts.json', {})
}

export function readVideoSummaries(directory: string) {
  return readOptionalData<Record<string, string>>(directory, 'video-summaries.json', {})
}

export function readVideoCorrections(directory: string) {
  return readOptionalData<VideoCorrections>(directory, 'video-corrections.json', {})
}

export function readAccents(directory: string) {
  return readOptionalData<Record<string, string>>(directory, 'accents.json', {})
}

export function readAccentPhrases(directory: string) {
  return readOptionalData<Record<string, string>>(directory, 'accent-phrases.json', {})
}

export function hasCommentsWithoutQuote(directory: string) {
  return existsSync(join(directory, COMMENTS_WITHOUT_QUOTE_FILE))
}

function toCommentKeys(keys: CommentKey[]) {
  return new Set(keys.map((key) => commentKey(key.videoId, key.n)))
}

export function readCommentsWithoutQuote(directory: string) {
  return toCommentKeys(readOptionalData<CommentKey[]>(directory, COMMENTS_WITHOUT_QUOTE_FILE, []))
}

export function readCommentsWithoutQuoteFile(path: string) {
  return toCommentKeys(JSON.parse(readFileSync(path, 'utf8')) as CommentKey[])
}
