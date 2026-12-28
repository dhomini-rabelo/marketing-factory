import type {
  EngagementKind,
  PeopleData,
  PostsStatus,
  Representative,
  RepresentativePost,
  RoleComments,
  Seniority,
} from '@/api/models/linkedin-competitor'
import { FORMAT_LABELS, NOT_SHOWN } from '@/pages/channel/linkedin/utils/calculos'

export const SMALL_SAMPLE_LIMIT = 20
export const MAX_PROFILES_READ = 3
const PERCENT = 100

export const SENIORITY_ORDER: Seniority[] = ['c-level', 'director', 'manager', 'specialist', 'other', 'unknown']

export const SENIORITY_LABELS: Record<Seniority, string> = {
  'c-level': 'C-level',
  director: 'Diretoria',
  manager: 'Gerência',
  specialist: 'Especialista',
  other: 'Outro',
  unknown: 'Cargo não aparece',
}

export const ENGAGEMENT_LABELS: Record<EngagementKind, string> = {
  reaction: 'Curtiu',
  comment: 'Comentou',
  repost: 'Repostou',
}

export const ENGAGEMENT_KINDS: EngagementKind[] = ['reaction', 'comment', 'repost']

export const POSTS_STATUS_LABELS: Record<PostsStatus, string> = {
  read: 'posts lidos',
  not_visible: 'perfil não abre',
  none_in_window: 'não publicou nos 90 dias',
  not_read: 'posts não lidos',
}

export const POSTS_STATUS_NOTES: Record<Exclude<PostsStatus, 'read'>, string> = {
  not_visible: 'O perfil não abriu para a conta logada; o Grok não tentou outra via.',
  none_in_window: 'O perfil abriu e não tem post autoral nos últimos 90 dias.',
  not_read: `Fora dos ${MAX_PROFILES_READ} perfis que o Grok abre por concorrente (os de maior cargo primeiro).`,
}

export type SeniorityStat = {
  seniority: Seniority
  comments: number
  share: number
}

export type RoleStat = RoleComments & {
  share: number
}

export type EngagedPost = {
  url: string
  kinds: EngagementKind[]
}

export function isSmallSample(people: PeopleData): boolean {
  return people.sample.commentsRead < SMALL_SAMPLE_LIMIT
}

export function hasCommentersSample(people: PeopleData): boolean {
  return people.commenters !== null && people.sample.commentsRead > 0
}

export function formatShare(share: number): string {
  return `${Math.round(share * PERCENT)}%`
}

export function rankRoles(people: PeopleData): RoleStat[] {
  if (!people.commenters) return []
  return [...people.commenters.byRole]
    .sort((first, second) => second.comments - first.comments)
    .map((item) => ({ ...item, share: item.comments / people.sample.commentsRead }))
}

export function totalsBySeniority(people: PeopleData): SeniorityStat[] {
  const commenters = people.commenters
  if (!commenters) return []
  const counts = SENIORITY_ORDER.map((seniority) => ({
    seniority,
    comments:
      seniority === 'unknown'
        ? commenters.unknownRole
        : commenters.byRole.filter((item) => item.seniority === seniority).reduce((sum, item) => sum + item.comments, 0),
  }))
  return counts
    .filter((item) => item.comments > 0)
    .map((item) => ({ ...item, share: item.comments / people.sample.commentsRead }))
}

export function countEngagement(representative: Representative): Record<EngagementKind, number> {
  const counts: Record<EngagementKind, number> = { reaction: 0, comment: 0, repost: 0 }
  const postsByKind: Record<EngagementKind, Set<string>> = { reaction: new Set(), comment: new Set(), repost: new Set() }
  representative.engagement.forEach((item) => postsByKind[item.kind].add(item.postUrl))
  ;(Object.keys(counts) as EngagementKind[]).forEach((kind) => {
    counts[kind] = postsByKind[kind].size
  })
  return counts
}

export function listEngagedPosts(representative: Representative): EngagedPost[] {
  const urls = [...new Set(representative.engagement.map((item) => item.postUrl))]
  return urls.map((url) => ({
    url,
    kinds: ENGAGEMENT_KINDS.filter((kind) =>
      representative.engagement.some((item) => item.postUrl === url && item.kind === kind),
    ),
  }))
}

export function sortRepresentatives(representatives: Representative[]): Representative[] {
  return [...representatives].sort((first, second) => {
    const bySeniority = SENIORITY_ORDER.indexOf(first.seniority) - SENIORITY_ORDER.indexOf(second.seniority)
    return bySeniority !== 0 ? bySeniority : second.engagement.length - first.engagement.length
  })
}

export function summarizeFormats(posts: RepresentativePost[]): string {
  const counts = new Map<string, number>()
  posts.forEach((post) => counts.set(FORMAT_LABELS[post.format], (counts.get(FORMAT_LABELS[post.format]) ?? 0) + 1))
  return [...counts.entries()]
    .sort((first, second) => second[1] - first[1])
    .map(([label, count]) => `${count} ${label.toLowerCase()}`)
    .join(' · ')
}

export function averageReactions(posts: RepresentativePost[]): number | null {
  const shown = posts.map((post) => post.reactions).filter((value) => value !== null)
  if (shown.length === 0) return null
  return Math.round(shown.reduce((sum, value) => sum + value, 0) / shown.length)
}

export function topKnownRole(people: PeopleData): RoleStat | null {
  return rankRoles(people)[0] ?? null
}

export function countOpenedProfiles(people: PeopleData): number {
  return people.representatives.filter((item) => item.postsStatus !== 'not_read').length
}

export function describeTopRole(people: PeopleData): string {
  const top = topKnownRole(people)
  if (!hasCommentersSample(people) || !top) return NOT_SHOWN
  const smallNote = isSmallSample(people) ? ' (amostra pequena)' : ''
  return `${top.role} (${top.comments} comentários)${smallNote}`
}

export function describeRepresentatives(people: PeopleData): string {
  if (!hasCommentersSample(people)) return NOT_SHOWN
  const representatives = sortRepresentatives(people.representatives)
  if (representatives.length === 0) return 'nenhum representante apareceu na amostra'
  const highest = representatives[0]
  return `${representatives.length} (${highest.name}, ${SENIORITY_LABELS[highest.seniority]})`
}
