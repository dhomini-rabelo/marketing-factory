import { readFileSync } from 'node:fs'
import type {
  YoutubeCreator,
  YoutubeResearchDocument,
  YoutubeThirdPartyVideo,
} from '@domain/competitor-analysis'
import type { BrandKey } from './values'

export type ReportTexts = Pick<
  YoutubeResearchDocument,
  'lead' | 'conclusions' | 'recommendation' | 'notes' | 'outreach' | 'gaps'
> & { brandNotes: Record<BrandKey, YoutubeResearchDocument['lead']> }

type CommentKey = { videoId: string; n: number }

export type CreatorTexts = Record<string, Partial<Pick<YoutubeCreator, 'niche' | 'reason' | 'commercialNotes'>>>

export type VideoCorrections = Record<
  string,
  Partial<Pick<YoutubeThirdPartyVideo, 'commercialSignal' | 'commercialExcerpt' | 'mainBrand' | 'sponsor'>>
>

function readData<Content>(file: string): Content {
  return JSON.parse(readFileSync(new URL(`./curated/${file}`, import.meta.url), 'utf8')) as Content
}

export function commentKey(videoId: string, position: number) {
  return `${videoId}:${position}`
}

export function readReportTexts() {
  return readData<ReportTexts>('report-texts.json')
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
