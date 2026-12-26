import { readFileSync } from 'node:fs'
import type { HomeMarket, YoutubeCreator, YoutubeThirdPartyVideo } from '@domain/competitor-analysis'

export const EXAMPLE_COLLECTION_URL = new URL(
  '../../../../../docs/pesquisa-youtube/exemplo-cally/',
  import.meta.url,
)

type CommentKey = { videoId: string; n: number }

export type CreatorTexts = Record<string, Partial<Pick<YoutubeCreator, 'niche' | 'commercialNotes'>>>

export type VideoCorrections = Record<
  string,
  Partial<Pick<YoutubeThirdPartyVideo, 'commercialSignal' | 'commercialExcerpt' | 'mainBrand' | 'sponsor'>>
>

function readData<Content>(file: string): Content {
  return JSON.parse(readFileSync(new URL(file, EXAMPLE_COLLECTION_URL), 'utf8')) as Content
}

export function commentKey(videoId: string, position: number) {
  return `${videoId}:${position}`
}

export function readHomeMarket() {
  return readData<{ homeMarket: HomeMarket }>('pesquisa.json').homeMarket
}

export function readCreatorTexts() {
  return readData<CreatorTexts>('creator-texts.json')
}

export function readVideoSummaries() {
  return readData<Record<string, string>>('video-summaries.json')
}

export function readVideoCorrections() {
  return readData<VideoCorrections>('video-corrections.json')
}

export function readAccents() {
  return readData<Record<string, string>>('accents.json')
}

export function readAccentPhrases() {
  return readData<Record<string, string>>('accent-phrases.json')
}

export function readCommentsWithoutQuote() {
  const keys = readData<CommentKey[]>('comments-without-quote.json')

  return new Set(keys.map((key) => commentKey(key.videoId, key.n)))
}
