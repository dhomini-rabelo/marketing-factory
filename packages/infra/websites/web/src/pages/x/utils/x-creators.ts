import { XStageStatus } from '@/api/models/x'
import type { XIndicator } from '@/api/models/x-indicators'
import { XCollectionStatus, type XSignal, XSearchStatus } from '@/api/models/x-competitor'
import {
  type XContentLanguage,
  type XCreator,
  type XCreatorSearch,
  type XCreatorsDocument,
  type XCreatorType,
  type XCreatorVideo,
  XDisclosure,
} from '@/api/models/x-round-document'
import { buildXPostFocusKey } from '@/pages/x/utils/x-focus-key'
import { normalizeXTopic } from '@/pages/x/utils/x-topics'

export const X_CREATORS_LIST_FOCUS_KEY = 'creators:list'
export const X_OTHER_TOOLS = 'Outras'
export const X_NO_SYNTHESIS = 'As conclusões entram quando a coleta terminar'

const TOPIC_PREFIX = 'creators/signals/topic/'
const COUNT_SUFFIX = '/count'

export type XCreatorsFilter = {
  type: XCreatorType
  language: XContentLanguage
}

export type XBestVideo = {
  video: XCreatorVideo
  isByBookmarks: boolean
}

const PREVIEW_LENGTH = 60

export function sortXCreatorsByFollowers(creators: XCreator[]): XCreator[] {
  return [...creators].sort((first, second) => (second.followers ?? -1) - (first.followers ?? -1))
}

export function findXBestVideo(videos: XCreatorVideo[]): XBestVideo | undefined {
  const isByBookmarks = videos.some((video) => video.metrics.bookmarks !== null)
  const measure = isByBookmarks
    ? (video: XCreatorVideo) => video.metrics.bookmarks
    : getXVideoInteractions
  const [video] = [...videos].sort(
    (first, second) => (measure(second) ?? -1) - (measure(first) ?? -1),
  )

  return video && { video, isByBookmarks }
}

export function listXOpenedVideos(
  creators: XCreator[],
): { creator: XCreator; video: XCreatorVideo }[] {
  const opened = creators.flatMap((creator) =>
    creator.videos.filter((video) => video.opened).map((video) => ({ creator, video })),
  )
  const isByBookmarks = opened.some(({ video }) => video.metrics.bookmarks !== null)
  const measure = (video: XCreatorVideo) =>
    (isByBookmarks ? video.metrics.bookmarks : getXVideoInteractions(video)) ?? -1

  return opened.sort((first, second) => measure(second.video) - measure(first.video))
}

export function toXCreatorsStage(creators: XCreatorsDocument): XStageStatus {
  return creators.status === XCollectionStatus.COMPLETE
    ? XStageStatus.DONE
    : XStageStatus.INTERRUPTED
}

export function getXVideoInteractions(video: XCreatorVideo): number | null {
  const { likes, replies, reposts } = video.metrics

  return likes === null || replies === null || reposts === null ? null : likes + replies + reposts
}

export function summarizeXDisclosure(videos: XCreatorVideo[]): XDisclosure {
  if (videos.some((video) => video.disclosure === XDisclosure.DECLARED)) {
    return XDisclosure.DECLARED
  }

  const hasNoNotice =
    videos.length > 0 && videos.every((video) => video.disclosure === XDisclosure.NOT_DECLARED)

  return hasNoNotice ? XDisclosure.NOT_DECLARED : XDisclosure.UNCLEAR
}

export function summarizeXCreatorsVolume(creators: XCreator[]): string {
  const videos = creators.flatMap((creator) => creator.videos)
  const declared = videos.filter((video) => video.disclosure === XDisclosure.DECLARED).length
  const people = creators.length === 1 ? '1 criador' : `${creators.length} criadores`
  const watched = videos.length === 1 ? '1 vídeo' : `${videos.length} vídeos`

  return `${people}, ${watched}, ${declared} com publicidade declarada`
}

export function previewXText(text: string): string {
  return text.length > PREVIEW_LENGTH ? `${text.slice(0, PREVIEW_LENGTH)}…` : text
}

export function buildXCreatorFocusKey(handle: string): string {
  return `creator:${toHandleReference(handle)}`
}

export function findXCreator(creators: XCreator[], handle: string): XCreator | undefined {
  const reference = toHandleReference(handle)

  return creators.find((creator) => toHandleReference(creator.handle) === reference)
}

export function listXCreatorTools(creator: XCreator, competitorNames: string[]): string[] {
  const names = new Map(competitorNames.map((name) => [toNameReference(name), name]))
  const tools = creator.videos
    .flatMap((video) => video.tools)
    .map((tool) => names.get(toNameReference(tool)) ?? X_OTHER_TOOLS)

  return [...new Set(tools)]
}

export function matchesXCreatorFilter(
  creator: XCreator,
  filter: XCreatorsFilter,
): boolean {
  return creator.type === filter.type && creator.language === filter.language
}

function toHandleReference(handle: string): string {
  return handle.trim().replace(/^@/, '').toLowerCase()
}

function toNameReference(name: string): string {
  return name.trim().toLowerCase()
}

export function findXCreatorsTopicCountKey(label: string, indicators: XIndicator[]): string {
  const expected = normalizeXTopic(label)
  const match = indicators.find(
    ({ key }) =>
      key.startsWith(TOPIC_PREFIX) &&
      key.endsWith(COUNT_SUFFIX) &&
      normalizeXTopic(
        decodeURIComponent(key.slice(TOPIC_PREFIX.length, -COUNT_SUFFIX.length)),
      ) === expected,
  )

  return match?.key ?? `${TOPIC_PREFIX}${encodeURIComponent(label)}${COUNT_SUFFIX}`
}

export function findXVideoCreator(creators: XCreator[], url: string): XCreator | undefined {
  const postKey = buildXPostFocusKey(url)

  return creators.find((creator) =>
    creator.videos.some((video) => buildXPostFocusKey(video.url) === postKey),
  )
}

export function groupXSignalsByVideo(signals: XSignal[]): [string, XSignal[]][] {
  const videos = new Map<string, [string, XSignal[]]>()

  for (const signal of signals) {
    const postKey = buildXPostFocusKey(signal.sourceUrl)
    const [url, grouped] = videos.get(postKey) ?? [signal.sourceUrl, []]
    videos.set(postKey, [url, [...grouped, signal]])
  }

  return [...videos.values()]
}

export function summarizeXReplies(creators: XCreator[], signalCount: number): string | undefined {
  const read = creators
    .flatMap((creator) => creator.videos)
    .filter((video) => video.repliesRead > 0)
  const total = read.reduce((sum, video) => sum + video.repliesRead, 0)

  if (total === 0) {
    return undefined
  }

  const replies = total === 1 ? '1 resposta lida' : `${total} respostas lidas`
  const videos = read.length === 1 ? '1 vídeo' : `${read.length} vídeos`

  return `${replies} em ${videos}, ${signalCount} com sinal`
}

export function summarizeXSearches(searches: XCreatorSearch[]): string {
  const done = searches.filter((search) => search.status === XSearchStatus.DONE)
  const resultsRead = done.reduce((total, search) => total + search.resultsRead, 0)
  const valid = done.reduce((total, search) => total + search.valid, 0)
  const made = done.length === 1 ? '1 busca feita' : `${done.length} buscas feitas`

  return `${made}, ${resultsRead} resultados lidos, ${valid} válidos`
}

export function groupXCreatorSearches(searches: XCreatorSearch[]): [string, XCreatorSearch[]][] {
  const terms = new Map<string, XCreatorSearch[]>()

  for (const search of searches) {
    terms.set(search.query, [...(terms.get(search.query) ?? []), search])
  }

  return [...terms.entries()]
}
