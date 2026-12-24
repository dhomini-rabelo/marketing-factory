import type { XIndicators, XRound } from '@/api/models/x'
import {
  type XEvidence,
  XEvidenceKind,
  XSignalDocumentSource,
} from '@/api/models/x-round-document'
import { formatXIndicator, X_LOAD_FAILED } from './format-x-number'
import { buildXIndicatorFocusKey, buildXPostFocusKey, getXPostNumber } from './x-focus-key'
import { getXIndicatorTab, nameXIndicator } from './x-indicator-name'
import { buildXCompetitorTab, X_CREATORS_TAB, X_OVERVIEW_TAB, type XTab } from './x-tab'

export enum XProofKind {
  ITEM = 'item',
  SIGNAL = 'signal',
  INDICATOR = 'indicator',
  PROFILE = 'profile',
  MISSING = 'missing',
}

export type XProofItem = {
  kind: XProofKind.ITEM
  text: string
  date: string
  owner: string
  url: string
  tab: XTab
  focusKey: string
}

export type XProof =
  | XProofItem
  | {
      kind: XProofKind.SIGNAL
      quote: string
      quotePt: string | null
      language: string | null
      topic: string
    }
  | {
      kind: XProofKind.INDICATOR
      name: string
      valueText: string
      sample: number | null
      tab: XTab
      focusKey: string
    }
  | { kind: XProofKind.PROFILE; name: string; url: string }
  | { kind: XProofKind.MISSING }

type XProofSource = {
  round: XRound
  indicators: XIndicators | undefined
}

type XSignalEvidence = Extract<XEvidence, { kind: XEvidenceKind.SIGNAL }>

type XItemGroup = {
  owner: string
  tab: XTab
  items: { url: string; text: string; publishedAt: string }[]
}

const CATEGORY_OWNER = 'Categoria'
const PROFILE_HOST_PATTERN = /^https?:\/\/(?:(?:www|mobile)\.)?(?:twitter\.com|x\.com)/

export function toXEvidence(urls: string[]): XEvidence[] {
  return urls.map((url) => ({ kind: XEvidenceKind.POST, url }))
}

export function resolveXProof(evidence: XEvidence, source: XProofSource): XProof {
  if (evidence.kind === XEvidenceKind.SIGNAL) {
    return resolveSignal(evidence, source.round)
  }

  if (evidence.kind === XEvidenceKind.INDICATOR) {
    return resolveIndicator(evidence.key, source.indicators)
  }

  return resolveUrl(evidence.url, source.round)
}

function resolveSignal(evidence: XSignalEvidence, round: XRound): XProof {
  const documents = {
    [XSignalDocumentSource.COMPETITOR]: round.competitors.find(
      (competitor) => competitor.name === evidence.competitor,
    ),
    [XSignalDocumentSource.CREATORS]: round.creators,
    [XSignalDocumentSource.CATEGORY]: round.category,
  }
  const signal = documents[evidence.source]?.signals.find((item) => item.id === evidence.id)

  if (!signal) {
    return { kind: XProofKind.MISSING }
  }

  const { quote, quotePt, language, topic } = signal
  return { kind: XProofKind.SIGNAL, quote, quotePt, language, topic }
}

function resolveIndicator(key: string, indicators: XIndicators | undefined): XProof {
  const indicator = indicators?.indicators.find((item) => item.key === key)

  if (indicators && !indicator) {
    return { kind: XProofKind.MISSING }
  }

  return {
    kind: XProofKind.INDICATOR,
    name: nameXIndicator(key),
    valueText: indicator ? formatXIndicator(indicator) : X_LOAD_FAILED,
    sample: indicator?.sample ?? null,
    tab: getXIndicatorTab(key),
    focusKey: buildXIndicatorFocusKey(key),
  }
}

function resolveUrl(url: string, round: XRound): XProof {
  const reference = toReference(url)

  for (const group of listItemGroups(round)) {
    const item = group.items.find((candidate) => toReference(candidate.url) === reference)

    if (item) {
      return {
        kind: XProofKind.ITEM,
        text: item.text,
        date: item.publishedAt,
        owner: group.owner,
        url: item.url,
        tab: group.tab,
        focusKey: buildXPostFocusKey(item.url),
      }
    }
  }

  const profile = listProfiles(round).find(
    (candidate) => candidate.url && toReference(candidate.url) === reference,
  )

  return profile
    ? { kind: XProofKind.PROFILE, name: profile.name, url }
    : { kind: XProofKind.MISSING }
}

function listItemGroups(round: XRound): XItemGroup[] {
  const competitorGroups = round.competitors.map((competitor) => ({
    owner: competitor.name,
    tab: buildXCompetitorTab(competitor.name),
    items: [
      ...competitor.posts,
      ...competitor.mentions,
      ...competitor.representatives.flatMap((representative) => representative.posts),
    ],
  }))
  const creatorGroups = (round.creators?.creators ?? []).map((creator) => ({
    owner: creator.name ?? `@${creator.handle}`,
    tab: X_CREATORS_TAB,
    items: creator.videos,
  }))

  return [
    ...competitorGroups,
    ...creatorGroups,
    { owner: CATEGORY_OWNER, tab: X_OVERVIEW_TAB, items: round.category?.requests ?? [] },
  ]
}

function listProfiles(round: XRound): { name: string; url: string | null }[] {
  return [
    ...round.competitors.flatMap((competitor) => [
      { name: competitor.name, url: competitor.profile.url },
      ...competitor.representatives,
    ]),
    ...(round.creators?.creators ?? []).map((creator) => ({
      name: creator.name ?? `@${creator.handle}`,
      url: creator.profileUrl,
    })),
  ]
}

function toReference(url: string): string {
  const postNumber = getXPostNumber(url)

  if (postNumber) {
    return `post:${postNumber}`
  }

  return url.trim().toLowerCase().replace(PROFILE_HOST_PATTERN, 'x.com').replace(/\/+$/, '')
}
