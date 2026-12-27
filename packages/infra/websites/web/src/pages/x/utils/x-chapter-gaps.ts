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
import {
  areXConclusionsUnchaptered,
  X_UNCHAPTERED_NOTE,
} from '@/pages/x/utils/x-conclusions'
import { isXGapsClosed, X_GAPS_MIN_COMPANIES } from '@/pages/x/utils/x-gaps'
import { X_STAGE_LABELS } from './x-labels'
import { describeXMissingSituation, isXFailedSearchField } from './x-missing-situation'
import { isXPeopleSearchPending } from './x-people'
import { findXSearchFailure, XSearchFailure } from './x-search-failure'

export { findXSearchFailure, XSearchFailure }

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

function getSearchName({ purpose, query }: Pick<XMentionSearch, 'purpose' | 'query'>): string {
  return purpose ? PURPOSE_LABELS[purpose] : `"${query}"`
}

export function describeXFailedSearches(searches: XMentionSearch[]): string | null {
  const failed = searches.filter((search) => search.outcome === XSearchOutcome.OPERATOR_FAILED)
  const groups = [
    {
      names: failed.filter((search) => search.resultsRead === 0).map(getSearchName),
      ending: '. Não dá para dizer que não existe.',
    },
    {
      names: failed.filter((search) => search.resultsRead > 0).map(getSearchName),
      ending: '; usamos uma busca alternativa.',
    },
  ]
  const sentences = groups
    .filter(({ names }) => names.length > 0)
    .map(({ names, ending }) => {
      const subject = names.length > 1 ? 'As buscas' : 'A busca'
      const verb = names.length > 1 ? 'não funcionaram' : 'não funcionou'

      return `${subject} ${joinNames(names)} ${verb}${ending}`
    })

  return sentences.length > 0 ? sentences.join(' ') : null
}

function listCompanySearches({ mentionSearches, brandReplySearch }: XCompetitor) {
  const replySearch: XBrandReplySearch[] = brandReplySearch ? [brandReplySearch] : []

  return [
    ...mentionSearches.map((search) => ({
      search,
      name: getSearchName(search),
    })),
    ...replySearch.map((search) => ({ search, name: 'das respostas da marca' })),
  ]
}

function describeCutSearches(searches: { name: string; company: string }[]): string[] {
  const companiesByKind = new Map<string, Set<string>>()

  for (const { name, company } of searches) {
    companiesByKind.set(name, (companiesByKind.get(name) ?? new Set()).add(company))
  }

  if (companiesByKind.size <= 1) {
    return searches.map(
      ({ name, company }) => `A busca ${name} de ${company} tinha mais resultado do que foi lido`,
    )
  }

  const kindsByCompanies = new Map<string, string[]>()

  for (const [kind, companies] of companiesByKind) {
    const owners = joinNames([...companies])
    kindsByCompanies.set(owners, [...(kindsByCompanies.get(owners) ?? []), kind])
  }

  const parts = [...kindsByCompanies].map(
    ([owners, kinds]) => `${joinNames(kinds)} de ${owners}`,
  )

  return [`Tinham mais resultado do que foi lido as buscas ${parts.join('; ')}`]
}

function listSearchGaps(competitors: XCompetitor[]): string[] {
  const searches = competitors.flatMap((competitor) =>
    listCompanySearches(competitor).map(({ search, name }) => ({
      search,
      name,
      company: competitor.name,
      subject: `A busca ${name} de ${competitor.name}`,
    })),
  )
  const cut = describeCutSearches(searches.filter(({ search }) => search.reachedLimit === true))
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

function describeLimit(field: string, competitor?: XCompetitor): string {
  const { label, text } = describeXMissingSituation(field, competitor)
  const owner = competitor ? ` de ${competitor.name}` : ''

  return `${label}${owner}: ${text.charAt(0).toLowerCase()}${text.slice(1).replace(/\.$/, '')}`
}

function listCompanyLimits(chapter: XChapterId, competitors: XCompetitor[]): string[] {
  const isEveryField = chapter === 'overview' || chapter === 'companies'
  const saysFailedSearches = SEARCH_CHAPTERS.includes(chapter)

  return competitors.flatMap((competitor) => {
    const { limits } = competitor
    const isPeoplePending = isXPeopleSearchPending(competitor)

    return limits.missing
      .filter(({ field }) => {
        const root = getFieldRoot(field)
        const isOfChapter = isEveryField || FIELD_CHAPTERS[root]?.includes(chapter) === true
        const isOfPendingSearch =
          isPeoplePending && FIELD_CHAPTERS[root]?.includes('people') === true

        const isAlreadySaid = saysFailedSearches && isXFailedSearchField(field, competitor)

        return root !== 'stages' && isOfChapter && !isOfPendingSearch && !isAlreadySaid
      })
      .map(({ field }) => describeLimit(field, competitor))
  })
}

function listDocumentLimits(limits: XLimits | undefined): string[] {
  return (limits?.missing ?? []).map(({ field }) => describeLimit(field))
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

export function joinNames(names: string[]): string {
  const last = names[names.length - 1]
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} e ${last}` : last
}

function groupByCompany(items: string[], names: string[]): string[] {
  const longestFirst = [...names].sort((first, second) => second.length - first.length)
  const groups = new Map<string, { parts: string[]; owners: string[] }>()

  for (const item of new Set(items)) {
    const owner = longestFirst.find((name) => item.includes(` de ${name}`))
    const parts = owner === undefined ? [item] : item.split(` de ${owner}`)
    const key = JSON.stringify(parts)
    const group = groups.get(key) ?? { parts, owners: [] }

    if (owner !== undefined) {
      group.owners.push(owner)
    }

    groups.set(key, group)
  }

  return [...groups.values()].map(({ parts, owners }) => parts.join(` de ${joinNames(owners)}`))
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

  const names = competitors.map(({ name }) => name)

  return groupByCompany(items, names).map((item) => ({
    item,
    searchedIn: null,
  }))
}

export function describeXMissingStep(
  chapter: XChapterId,
  round: XRound,
  company?: string,
): string {
  if (chapter === 'category' && (!round.category || round.missing.category)) {
    return 'Ainda falta ler: categoria.'
  }

  if (chapter === 'creators' && (!round.creators || round.missing.creators)) {
    return 'Ainda falta ler: criadores.'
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
      return `Ainda falta ler: ${X_STAGE_LABELS[stage]}.`
    }
  }

  if (chapter === 'gaps' && round.synthesis && isXGapsClosed(round)) {
    return `Falta ler pelo menos ${X_GAPS_MIN_COMPANIES} empresas.`
  }

  if (!round.synthesis) {
    return 'Falta a síntese.'
  }

  return areXConclusionsUnchaptered(round.synthesis.conclusions)
    ? X_UNCHAPTERED_NOTE
    : 'A síntese não trouxe conclusão para este capítulo.'
}
