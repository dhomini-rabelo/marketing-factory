import type { OpeningUnknown } from '@/layout/components/research/opening-unknowns'
import { type XCompetitor, type XRound, XMissingReason, XStage, XStageStatus } from '@/api/models/x'
import {
  type XBrandReplySearch,
  type XLimits,
  type XMentionSearch,
  XMentionSearchPurpose,
  XSearchOutcome,
} from '@/api/models/x-competitor'
import type { XChapterId } from './x-chapters'
import { isXGapsClosed, X_GAPS_MIN_COMPANIES } from '@/pages/x/utils/x-gaps'
import { X_STAGE_LABELS } from './x-labels'
import { getXMissingFieldLabel } from './x-limits'
import { isXPeopleSearchPending } from './x-people'

export enum XSearchFailure {
  FALLBACK = 'fallback',
  FAILED = 'failed',
}

const CHAPTER_STAGES: Record<XChapterId, XStage[]> = {
  overview: Object.values(XStage),
  mentions: [XStage.MENTIONS, XStage.REPUTATION],
  people: [XStage.PEOPLE],
  posts: [XStage.RECENT, XStage.BEST, XStage.INSIDE, XStage.CONVERSATIONS],
  category: [],
  moments: [XStage.MENTIONS, XStage.REPUTATION],
  creators: [],
  gaps: [],
  companies: Object.values(XStage),
}

const STAGE_QUESTIONS: Record<XStage, string> = {
  [XStage.RECENT]: 'O que saiu por último na conta',
  [XStage.BEST]: 'O que mais rendeu na conta',
  [XStage.INSIDE]: 'O que há dentro dos posts',
  [XStage.CONVERSATIONS]: 'O que o público respondeu',
  [XStage.MENTIONS]: 'O que o público diz',
  [XStage.REPUTATION]: 'O que está por trás das menções',
  [XStage.PEOPLE]: 'O que publicam as pessoas',
}

const COMPANY_CHAPTERS: XChapterId[] = [
  'overview',
  'mentions',
  'people',
  'posts',
  'moments',
  'gaps',
  'companies',
]

const SEARCH_CHAPTERS: XChapterId[] = ['overview', 'mentions', 'companies']

const PURPOSE_LABELS: Record<XMentionSearchPurpose, string> = {
  [XMentionSearchPurpose.HANDLE]: 'pelo @',
  [XMentionSearchPurpose.BRAND]: 'pelo nome',
  [XMentionSearchPurpose.COMPARISON]: 'de comparações',
  [XMentionSearchPurpose.COMPLAINT]: 'de queixas',
  [XMentionSearchPurpose.SWITCH]: 'de trocas',
  [XMentionSearchPurpose.PORTUGUESE]: 'em português',
}

const FIELD_CHAPTERS: Partial<Record<string, XChapterId[]>> = {
  profile: ['posts'],
  positioning: ['posts'],
  posts: ['posts'],
  recent: ['posts'],
  coverage: ['posts'],
  themes: ['posts'],
  video: ['posts'],
  videos: ['posts'],
  metrics: ['posts'],
  replies: ['posts'],
  searchCheck: ['posts'],
  signals: ['mentions', 'posts'],
  mentions: ['mentions'],
  mentionSearches: ['mentions'],
  brandReplySearch: ['mentions'],
  events: ['moments'],
  representatives: ['people'],
  representativeSearch: ['people'],
}

const EXTRA_FIELD_LABELS: Partial<Record<string, string>> = {
  events: 'Momentos',
  brandReplySearch: 'Respostas da marca',
}

export function findXSearchFailure(
  searches: (Pick<XMentionSearch, 'outcome' | 'resultsRead'> | null)[],
): XSearchFailure | null {
  const failed = searches.filter((search) => search?.outcome === XSearchOutcome.OPERATOR_FAILED)

  if (failed.length === 0) {
    return null
  }

  return failed.some((search) => search?.resultsRead === 0)
    ? XSearchFailure.FAILED
    : XSearchFailure.FALLBACK
}

function listStageGaps(chapter: XChapterId, round: XRound, company?: string): string[] {
  return round.missing.competitors
    .filter((missing) => company === undefined || missing.name === company)
    .flatMap(({ name, stages }) =>
      CHAPTER_STAGES[chapter].flatMap((stage) => {
        const status = stages?.[stage]

        if (status === XStageStatus.NOT_STARTED) {
          return [`${STAGE_QUESTIONS[stage]} de ${name}: ainda não lido`]
        }

        return status === XStageStatus.INTERRUPTED
          ? [`${STAGE_QUESTIONS[stage]} de ${name}: leitura interrompida`]
          : []
      }),
    )
}

function listUnreadCompanies(chapter: XChapterId, round: XRound, company?: string): string[] {
  const names = round.missing.competitors
    .filter((missing) => !missing.stages && (company === undefined || missing.name === company))
    .map((missing) => missing.name)

  return COMPANY_CHAPTERS.includes(chapter) && names.length > 0
    ? [`Ainda não lidas: ${names.join(', ')}`]
    : []
}

function listCompanySearches({ mentionSearches, brandReplySearch }: XCompetitor) {
  const replySearch: XBrandReplySearch[] = brandReplySearch ? [brandReplySearch] : []

  return [
    ...mentionSearches.map((search) => ({
      search,
      name: search.purpose ? PURPOSE_LABELS[search.purpose] : `"${search.query}"`,
    })),
    ...replySearch.map((search) => ({ search, name: 'das respostas da marca' })),
  ]
}

function listSearchGaps(competitors: XCompetitor[]): string[] {
  const searches = competitors.flatMap((competitor) =>
    listCompanySearches(competitor).map(({ search, name }) => ({
      search,
      subject: `A busca ${name} de ${competitor.name}`,
    })),
  )
  const cut = searches
    .filter(({ search }) => search.reachedLimit === true)
    .map(({ subject }) => `${subject} tinha mais resultado do que foi lido`)
  const failed = searches
    .filter(({ search }) => search.outcome === XSearchOutcome.OPERATOR_FAILED)
    .map(({ search, subject }) =>
      search.resultsRead > 0
        ? `${subject} não funcionou; usamos uma busca alternativa`
        : `${subject} não funcionou. Não dá para dizer que não existe`,
    )

  return [...cut, ...failed]
}

function getFieldRoot(field: string): string {
  return field.split(/[.[]/)[0]
}

function findFieldLabel(field: string): string | null {
  const label = getXMissingFieldLabel(field)
  return label === field ? (EXTRA_FIELD_LABELS[field] ?? null) : label
}

function describeLimit(field: string, reason: string, company: string | null): string {
  const label = findFieldLabel(field) ?? findFieldLabel(getFieldRoot(field)) ?? 'Parte da coleta'
  const owner = company === null ? '' : ` de ${company}`

  return `${label}${owner}: ${reason.replace(/[.\s]+$/, '')}`
}

function listCompanyLimits(chapter: XChapterId, competitors: XCompetitor[]): string[] {
  const isEveryField = chapter === 'overview' || chapter === 'companies'

  return competitors.flatMap((competitor) => {
    const { name, limits } = competitor
    const isPeoplePending = isXPeopleSearchPending(competitor)

    return limits.missing
      .filter(({ field }) => {
        const root = getFieldRoot(field)
        const isOfChapter = isEveryField || FIELD_CHAPTERS[root]?.includes(chapter) === true
        const isOfPendingSearch =
          isPeoplePending && FIELD_CHAPTERS[root]?.includes('people') === true

        return root !== 'stages' && isOfChapter && !isOfPendingSearch
      })
      .map(({ field, reason }) => describeLimit(field, reason, name))
  })
}

function listDocumentLimits(limits: XLimits | undefined): string[] {
  return (limits?.missing ?? []).map(({ field, reason }) => describeLimit(field, reason, null))
}

function listDocumentGaps(chapter: XChapterId, { missing }: XRound): string[] {
  const isOverview = chapter === 'overview'
  const gaps: string[] = []

  if (missing.category && (isOverview || chapter === 'category')) {
    gaps.push(
      missing.category === XMissingReason.PARTIAL
        ? 'Categoria: lida só em parte'
        : 'Categoria: ainda não lida',
    )
  }

  if (missing.creators && (isOverview || chapter === 'creators')) {
    gaps.push(
      missing.creators === XMissingReason.PARTIAL
        ? 'Criadores: lidos só em parte'
        : 'Criadores: ainda não lidos',
    )
  }

  if (missing.synthesis && (isOverview || chapter === 'gaps')) {
    gaps.push('A síntese ainda não foi escrita')
  }

  return gaps
}

export function listXChapterGaps(
  chapter: XChapterId,
  round: XRound,
  company?: string,
): OpeningUnknown[] {
  const competitors = round.competitors.filter(
    (competitor) => company === undefined || competitor.name === company,
  )
  const items = [
    ...listStageGaps(chapter, round, company),
    ...listUnreadCompanies(chapter, round, company),
    ...(SEARCH_CHAPTERS.includes(chapter) ? listSearchGaps(competitors) : []),
    ...listCompanyLimits(chapter, competitors),
    ...(chapter === 'category' ? listDocumentLimits(round.category?.limits) : []),
    ...(chapter === 'creators' ? listDocumentLimits(round.creators?.limits) : []),
    ...listDocumentGaps(chapter, round),
  ]

  return [...new Set(items)].map((item) => ({ item, searchedIn: null }))
}

export function describeXMissingStep(
  chapter: XChapterId,
  round: XRound,
  company?: string,
): string {
  if (chapter === 'category' && (!round.category || round.missing.category)) {
    return 'Falta a etapa: categoria.'
  }

  if (chapter === 'creators' && (!round.creators || round.missing.creators)) {
    return 'Falta a etapa: criadores.'
  }

  if (CHAPTER_STAGES[chapter].length > 0) {
    const competitors = round.competitors.filter(
      (competitor) => company === undefined || competitor.name === company,
    )

    if (competitors.length === 0) {
      return company === undefined ? 'Falta ler as empresas.' : `Falta ler ${company}.`
    }

    const stage = CHAPTER_STAGES[chapter].find((candidate) =>
      competitors.some(({ stages }) => stages[candidate] !== XStageStatus.DONE),
    )

    if (stage) {
      return `Falta a etapa: ${X_STAGE_LABELS[stage]}.`
    }
  }

  if (chapter === 'gaps' && round.synthesis && isXGapsClosed(round)) {
    return `Falta ler pelo menos ${X_GAPS_MIN_COMPANIES} empresas.`
  }

  return round.synthesis
    ? 'A síntese não trouxe conclusão para este capítulo.'
    : 'Falta a síntese.'
}
