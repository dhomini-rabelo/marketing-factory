import { XStage, type XCompetitor, XStageStatus } from '@/api/models/x'
import {
  XAffiliationEvidenceType,
  type XMetrics,
  XPersonPostAbout,
  XPersonPostSource,
  type XRepresentative,
  type XRepresentativePost,
  XRepresentativeSource,
  XRoleType,
} from '@/api/models/x-competitor'
import { type XIndicator, XIndicatorNote } from '@/api/models/x-indicators'
import { buildXCompetitorKey } from '@/pages/x/utils/x-competitor-keys'

export const X_PEOPLE_LIMIT = 10
export const X_PERSON_THEMES = 3

export const X_EVIDENCE_TYPE_LABELS: Record<XAffiliationEvidenceType, string> = {
  [XAffiliationEvidenceType.BIO]: 'Bio do perfil',
  [XAffiliationEvidenceType.AFFILIATE_BADGE]: 'Selo de afiliado',
  [XAffiliationEvidenceType.COMPANY_POST]: 'Post da empresa',
}

export const X_ROLE_LABELS: Record<XRoleType, string> = {
  [XRoleType.FOUNDER]: 'fundador',
  [XRoleType.EXECUTIVE]: 'direção',
  [XRoleType.PRODUCT]: 'produto',
  [XRoleType.MARKETING]: 'marketing',
  [XRoleType.SALES]: 'vendas',
  [XRoleType.OTHER]: 'outro',
}

export const X_UNCHECKED_ROLE = 'papel não conferido'

export const X_FOUND_VIA_LABELS: Record<XRepresentativeSource, string> = {
  [XRepresentativeSource.READ_POSTS]: 'nos posts lidos',
  [XRepresentativeSource.AFFILIATES]: 'na lista de afiliados',
  [XRepresentativeSource.PEOPLE_SEARCH]: 'na busca de pessoas',
  [XRepresentativeSource.MENTION]: 'numa menção',
  [XRepresentativeSource.COMPANY_REPLY]: 'numa resposta da empresa',
}

export const X_ABOUT_LABELS: Record<XPersonPostAbout, string> = {
  [XPersonPostAbout.COMPANY]: 'Empresa',
  [XPersonPostAbout.PRODUCT]: 'Produto',
  [XPersonPostAbout.MARKET]: 'Mercado',
  [XPersonPostAbout.OTHER]: 'Outra coisa',
}

export const X_PERSON_POST_SOURCE_LABELS: Record<XPersonPostSource, string> = {
  [XPersonPostSource.RECENT]: 'post recente',
  [XPersonPostSource.SEARCH]: 'busca de 12 meses',
}

const MISSING_COMPARISON_TEXTS: Partial<Record<XIndicatorNote, string>> = {
  [XIndicatorNote.FEW_POSTS]:
    'Não dá para comparar: menos de 8 posts originais de um dos lados.',
  [XIndicatorNote.NOT_CALCULATED]:
    'Não dá para comparar: a mediana da conta oficial é zero ou não foi calculada.',
  [XIndicatorNote.NOT_SHOWN]: 'Não dá para comparar: o X não mostrou os números.',
}

export function explainXMissingComparison(indicator: XIndicator | undefined): string {
  const note = indicator?.note ?? XIndicatorNote.NOT_CALCULATED

  return (
    MISSING_COMPARISON_TEXTS[note] ??
    'Não dá para comparar: a comparação não foi calculada.'
  )
}

export function buildXPersonKey(companyName: string, handle: string, path: string): string {
  return buildXCompetitorKey(companyName, `people/${encodeURIComponent(handle)}/${path}`)
}

export function getXInteractions(item: { metrics: XMetrics }): number | null {
  const { likes, replies, reposts } = item.metrics

  return likes === null || replies === null || reposts === null ? null : likes + replies + reposts
}

export function rankXRepresentatives(people: XRepresentative[]): XRepresentative[] {
  return [...people].sort((first, second) => (second.followers ?? -1) - (first.followers ?? -1))
}

export function rankXPersonPosts(posts: XRepresentativePost[]): XRepresentativePost[] {
  return [...posts].sort(
    (first, second) => (getXInteractions(second) ?? -1) - (getXInteractions(first) ?? -1),
  )
}

export function listXWorkPosts(person: XRepresentative): XRepresentativePost[] {
  return person.posts.filter((post) => post.about !== XPersonPostAbout.OTHER)
}

export function findXBestPersonPost(person: XRepresentative): XRepresentativePost | undefined {
  const posts = listXWorkPosts(person)
  const isSourceRecorded = person.posts.some((post) => post.source !== null)
  const candidates = isSourceRecorded
    ? posts.filter((post) => post.source === XPersonPostSource.SEARCH)
    : posts

  return rankXPersonPosts(candidates)[0]
}

export function countXPostThemes(posts: XRepresentativePost[]): [string, number][] {
  const counts = new Map<string, number>()

  for (const { theme } of posts) {
    if (theme) {
      counts.set(theme, (counts.get(theme) ?? 0) + 1)
    }
  }

  return [...counts].sort((first, second) => second[1] - first[1])
}

export function hasXPeople(competitor: XCompetitor): boolean {
  return competitor.representatives.length > 0
}

export function wasXPeopleSearchDone(competitor: XCompetitor): boolean {
  return competitor.stages[XStage.PEOPLE] === XStageStatus.DONE
}

export function isXPeopleCounted(competitor: XCompetitor): boolean {
  return hasXPeople(competitor) || wasXPeopleSearchDone(competitor)
}

export function isXPeopleSearchPending(competitor: XCompetitor): boolean {
  return (
    competitor.stages[XStage.PEOPLE] === XStageStatus.NOT_STARTED && !hasXPeople(competitor)
  )
}

const PEOPLE_PART_LABELS = {
  accounts: 'Marca ou pessoa',
  who: 'Quem são',
  themes: 'Temas por papel',
  posts: 'O que rendeu',
  about: 'Como trata a empresa',
  searches: 'Procuramos e não achamos',
}

export type XPeoplePartKey = keyof typeof PEOPLE_PART_LABELS

export function buildXPeoplePartId(chapterId: string | null, part: XPeoplePartKey): string {
  return `x-${chapterId ?? 'people'}-people-${part}`
}

export function listXPeoplePartLinks(chapterId: string) {
  return (Object.keys(PEOPLE_PART_LABELS) as XPeoplePartKey[]).map((part) => ({
    id: buildXPeoplePartId(chapterId, part),
    label: PEOPLE_PART_LABELS[part],
  }))
}
