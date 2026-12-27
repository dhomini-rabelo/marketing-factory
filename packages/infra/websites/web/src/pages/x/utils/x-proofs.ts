import type { XIndicators, XRound } from '@/api/models/x'
import { XPersonPostAbout, XSignalOrigin } from '@/api/models/x-competitor'
import {
  type XEvidence,
  XEvidenceKind,
  XSignalDocumentSource,
} from '@/api/models/x-round-document'
import { formatXIndicator, X_LOAD_FAILED } from './format-x-number'
import {
  buildXCompanyDestination,
  X_CATEGORY_DESTINATION,
  buildXMentionsDestination,
  buildXPeopleDestination,
  X_CREATORS_DESTINATION,
  type XDestination,
} from './x-destination'
import { buildXIndicatorFocusKey, buildXPostFocusKey, getXPostNumber } from './x-focus-key'
import { nameXIndicator } from './x-indicator-name'
import { findXIndicatorDestination } from './x-indicator-tab'

export enum XProofKind {
  ITEM = 'item',
  SIGNAL = 'signal',
  INDICATOR = 'indicator',
  PROFILE = 'profile',
  MISSING = 'missing',
}

export type XProofTarget = {
  destination: XDestination | null
  focusKey: string
}

export type XProofItem = {
  kind: XProofKind.ITEM
  text: string
  date: string
  owner: string
  url: string
  destination: XDestination | null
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
      target: XProofTarget | null
    }
  | {
      kind: XProofKind.INDICATOR
      name: string
      valueText: string
      sample: number | null
      destination: XDestination | null
      focusKey: string
    }
  | { kind: XProofKind.PROFILE; name: string; url: string }
  | { kind: XProofKind.MISSING }

type XProofSource = {
  round: XRound
  indicators: XIndicators | undefined
  competitor?: string
}

type XUrlEvidenceKind =
  | XEvidenceKind.POST
  | XEvidenceKind.PERSON_POST
  | XEvidenceKind.CATEGORY_POST
  | XEvidenceKind.VIDEO
  | XEvidenceKind.MENTION

type XUrlEvidence = Extract<XEvidence, { kind: XUrlEvidenceKind }>

type XSignalEvidence = Extract<XEvidence, { kind: XEvidenceKind.SIGNAL }>

type XItemGroup = {
  kind: XUrlEvidenceKind
  owner: string
  destination: XDestination | null
  items: { url: string; text: string; publishedAt: string }[]
}

const SIGNAL_SOURCE_KINDS: Record<XSignalOrigin, XUrlEvidenceKind> = {
  [XSignalOrigin.REPLY]: XEvidenceKind.POST,
  [XSignalOrigin.MENTION]: XEvidenceKind.MENTION,
  [XSignalOrigin.CATEGORY]: XEvidenceKind.CATEGORY_POST,
  [XSignalOrigin.CREATOR_VIDEO]: XEvidenceKind.VIDEO,
}

const CATEGORY_OWNER = 'Categoria'
const PROFILE_HOST_PATTERN = /^https?:\/\/(?:(?:www|mobile)\.)?(?:twitter\.com|x\.com)/

export function toXEvidence(
  urls: string[],
  kind: XUrlEvidenceKind = XEvidenceKind.POST,
): XEvidence[] {
  return urls.map((url) => ({ kind, url }))
}

export function resolveXProof(evidence: XEvidence, source: XProofSource): XProof {
  if (evidence.kind === XEvidenceKind.SIGNAL) {
    return resolveSignal(evidence, source)
  }

  if (evidence.kind === XEvidenceKind.INDICATOR) {
    return resolveIndicator(evidence.key, source.indicators)
  }

  return resolveUrl(evidence, source)
}

function resolveSignal(evidence: XSignalEvidence, { round }: XProofSource): XProof {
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

  const { quote, quotePt, language, topic, origin, sourceUrl } = signal
  const found = findItem(
    { url: sourceUrl, kind: SIGNAL_SOURCE_KINDS[origin] },
    { round, competitor: evidence.competitor ?? undefined },
  )
  const target = found
    ? { destination: found.group.destination, focusKey: buildXPostFocusKey(found.item.url) }
    : null

  return { kind: XProofKind.SIGNAL, quote, quotePt, language, topic, target }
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
    destination: indicators ? findXIndicatorDestination(key, indicators.indicators) : null,
    focusKey: buildXIndicatorFocusKey(key),
  }
}

function findItem(
  { url, kind }: { url: string; kind: XUrlEvidenceKind },
  { round, competitor }: Pick<XProofSource, 'round' | 'competitor'>,
) {
  const reference = toReference(url)
  const rankGroup = (group: XItemGroup) =>
    Number(group.owner === competitor) * 2 + Number(group.kind === kind)
  const groups = listItemGroups(round).sort((first, second) => rankGroup(second) - rankGroup(first))

  for (const group of groups) {
    const item = group.items.find((candidate) => toReference(candidate.url) === reference)

    if (item) {
      return { group, item }
    }
  }

  return undefined
}

function resolveUrl(evidence: XUrlEvidence, source: XProofSource): XProof {
  const { url } = evidence
  const { round } = source
  const found = findItem(evidence, source)

  if (found) {
    const { group, item } = found

    return {
      kind: XProofKind.ITEM,
      text: item.text,
      date: item.publishedAt,
      owner: group.owner,
      url: item.url,
      destination: group.destination,
      focusKey: buildXPostFocusKey(item.url),
    }
  }

  const reference = toReference(url)
  const profile = listProfiles(round).find(
    (candidate) => candidate.url && toReference(candidate.url) === reference,
  )

  return profile
    ? { kind: XProofKind.PROFILE, name: profile.name, url }
    : { kind: XProofKind.MISSING }
}

function listItemGroups(round: XRound): XItemGroup[] {
  const competitorGroups = round.competitors.flatMap((competitor) => {
    const owner = competitor.name
    const personPosts = competitor.representatives.flatMap((representative) => representative.posts)

    return [
      {
        kind: XEvidenceKind.POST as const,
        owner,
        destination: buildXCompanyDestination(owner, 'all-posts'),
        items: competitor.posts,
      },
      {
        kind: XEvidenceKind.PERSON_POST as const,
        owner,
        destination: buildXPeopleDestination(owner),
        items: personPosts.filter((post) => post.about !== XPersonPostAbout.OTHER),
      },
      {
        kind: XEvidenceKind.PERSON_POST as const,
        owner,
        destination: null,
        items: personPosts.filter((post) => post.about === XPersonPostAbout.OTHER),
      },
      {
        kind: XEvidenceKind.MENTION as const,
        owner,
        destination: buildXMentionsDestination(owner),
        items: competitor.mentions,
      },
    ]
  })
  const creatorGroups = (round.creators?.creators ?? []).map((creator) => ({
    kind: XEvidenceKind.VIDEO as const,
    owner: creator.name ?? `@${creator.handle}`,
    destination: X_CREATORS_DESTINATION,
    items: creator.videos,
  }))
  const categoryRequestGroup = {
    kind: XEvidenceKind.MENTION as const,
    owner: CATEGORY_OWNER,
    destination: X_CATEGORY_DESTINATION,
    items: round.category?.requests ?? [],
  }
  const categoryPostGroup = {
    kind: XEvidenceKind.CATEGORY_POST as const,
    owner: CATEGORY_OWNER,
    destination: X_CATEGORY_DESTINATION,
    items: round.category?.posts ?? [],
  }

  return [...competitorGroups, ...creatorGroups, categoryRequestGroup, categoryPostGroup]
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
