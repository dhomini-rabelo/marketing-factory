import { type XCompetitor, XStage, XStageStatus } from '@/api/models/x'
import { X_STAGE_LABELS } from './x-labels'
import { getXMissingFieldLabel } from './x-limits'
import { hasXPeople, isXPeopleSearchPending } from './x-people'
import { findXSearchFailure, X_SEARCH_FAILURE_TEXTS, type XSearchFailure } from './x-search-failure'

type XGapPart = {
  stages: XStage[]
  hasData: (competitor: XCompetitor) => boolean
}

export type XMissingSituation = {
  label: string
  text: string
}

const PEOPLE_PENDING_TEXT =
  'A procura por pessoas ainda não começou. Vai mostrar quem fala pela empresa.'

const INCOMPLETE_TEXT = 'leitura incompleta'

const EMPTY_TEXTS: Record<XStageStatus, (what: string) => string> = {
  [XStageStatus.NOT_STARTED]: (what) => `Ainda não lido. Vai mostrar ${what}.`,
  [XStageStatus.INTERRUPTED]: (what) => `Leitura interrompida. Vai mostrar ${what}.`,
  [XStageStatus.DONE]: (what) => `Procuramos e não achamos ${what}.`,
}

const EXTRA_FIELD_LABELS: Partial<Record<string, string>> = {
  events: 'Momentos',
  brandReplySearch: 'Respostas da marca',
}

const PEOPLE_PART: XGapPart = { stages: [XStage.PEOPLE], hasData: hasXPeople }

const MENTIONS_PART: XGapPart = {
  stages: [XStage.MENTIONS, XStage.REPUTATION],
  hasData: (competitor) => competitor.mentions.length > 0,
}

const POSTS_PART: XGapPart = {
  stages: [XStage.RECENT, XStage.BEST],
  hasData: (competitor) => competitor.posts.length > 0,
}

const FIELD_PARTS: Partial<Record<string, XGapPart>> = {
  representatives: PEOPLE_PART,
  representativeSearch: PEOPLE_PART,
  mentions: MENTIONS_PART,
  mentionSearches: MENTIONS_PART,
  brandReplySearch: MENTIONS_PART,
  events: MENTIONS_PART,
  signals: {
    ...MENTIONS_PART,
    hasData: (competitor) => competitor.signals.length > 0,
  },
  replies: { ...POSTS_PART, stages: [XStage.CONVERSATIONS] },
  video: { ...POSTS_PART, stages: [XStage.INSIDE] },
  videos: { ...POSTS_PART, stages: [XStage.INSIDE] },
}

export function isXFailedSearchField(field: string, competitor: XCompetitor): boolean {
  return findSearchFailure(field.split(/[.[]/)[0], competitor) !== null
}

export function describeXEmptyPart(
  what: string,
  stage: XStageStatus,
  searchFailure: XSearchFailure | null = null,
): string {
  return searchFailure ? X_SEARCH_FAILURE_TEXTS[searchFailure] : EMPTY_TEXTS[stage](what)
}

function findLabel(field: string): string | null {
  const label = getXMissingFieldLabel(field)
  return label === field ? (EXTRA_FIELD_LABELS[field] ?? null) : label
}

function capitalize(label: string): string {
  return `${label.charAt(0).toUpperCase()}${label.slice(1)}`
}

function mergeStages(statuses: XStageStatus[]): XStageStatus {
  const [first] = statuses
  return statuses.every((status) => status === first) ? first : XStageStatus.INTERRUPTED
}

function findSearchFailure(root: string, competitor: XCompetitor) {
  if (root === 'brandReplySearch') {
    return findXSearchFailure([competitor.brandReplySearch])
  }

  return root === 'mentions' || root === 'mentionSearches'
    ? findXSearchFailure(competitor.mentionSearches)
    : null
}

function describeStatus(status: XStageStatus): string {
  if (status === XStageStatus.NOT_STARTED) {
    return 'ainda não lido'
  }

  return status === XStageStatus.INTERRUPTED ? 'leitura interrompida' : INCOMPLETE_TEXT
}

export function describeXMissingSituation(
  field: string,
  competitor?: XCompetitor,
): XMissingSituation {
  const [root, detail] = field.split(/[.[]/)
  const stage = Object.values(XStage).find((item) => root === 'stages' && item === detail)
  const knownLabel = stage ? X_STAGE_LABELS[stage] : (findLabel(field) ?? findLabel(root))
  const label = capitalize(knownLabel ?? 'Parte da coleta')

  if (!competitor || !knownLabel) {
    return { label, text: INCOMPLETE_TEXT }
  }

  const part = stage ? undefined : (FIELD_PARTS[root] ?? POSTS_PART)

  if (
    (part === PEOPLE_PART || stage === XStage.PEOPLE) &&
    isXPeopleSearchPending(competitor)
  ) {
    return { label, text: PEOPLE_PENDING_TEXT }
  }

  if (!part) {
    return { label, text: describeStatus(competitor.stages[stage!]) }
  }

  const status = mergeStages(part.stages.map((item) => competitor.stages[item]))
  const searchFailure = findSearchFailure(root, competitor)

  return {
    label,
    text:
      part.hasData(competitor) && !searchFailure
        ? describeStatus(status)
        : describeXEmptyPart(label.toLowerCase(), status, searchFailure),
  }
}
