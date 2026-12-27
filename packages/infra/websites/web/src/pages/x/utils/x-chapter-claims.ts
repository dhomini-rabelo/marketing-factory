import type { XCompetitor, XRound } from '@/api/models/x'
import type { XSummaryItem } from '@/api/models/x-competitor'
import { XSignalOrigin } from '@/api/models/x-competitor'
import type { XChapterId } from './x-chapters'
import { getXPostNumber } from './x-focus-key'

export type XChapterClaim = {
  company: string | null
  claim: string
  evidenceUrls: string[]
}

type XClaimChapter = 'mentions' | 'people' | 'posts'

const PROFILE_HOST_PATTERN = /^https?:\/\/(?:(?:www|mobile)\.)?(?:twitter\.com|x\.com)/

function toReference(url: string): string {
  return (
    getXPostNumber(url) ?? url.replace(PROFILE_HOST_PATTERN, '').replace(/\/+$/, '').toLowerCase()
  )
}

function listChapterReferences(competitor: XCompetitor): [XClaimChapter, Set<string>][] {
  const mentionUrls = [
    ...competitor.mentions.map((mention) => mention.url),
    ...competitor.signals
      .filter((signal) => signal.origin === XSignalOrigin.MENTION)
      .map((signal) => signal.sourceUrl),
  ]
  const personUrls = competitor.representatives.flatMap((person) => [
    person.url,
    ...(person.posts ?? []).map((post) => post.url),
  ])
  const officialUrls = [
    ...competitor.posts.map((post) => post.url),
    ...(competitor.profile.url ? [competitor.profile.url] : []),
  ]

  return [
    ['mentions', new Set(mentionUrls.map(toReference))],
    ['people', new Set(personUrls.map(toReference))],
    ['posts', new Set(officialUrls.map(toReference))],
  ]
}

function findClaimChapter(
  item: XSummaryItem,
  references: [XClaimChapter, Set<string>][],
): XClaimChapter {
  const urls = item.evidenceUrls.map(toReference)
  const counts = references.map(
    ([chapter, known]) => [chapter, urls.filter((url) => known.has(url)).length] as const,
  )
  const [winner] = counts.reduce((best, current) => (current[1] > best[1] ? current : best))

  return winner
}

function toClaim(company: string | null, { claim, evidenceUrls }: XSummaryItem): XChapterClaim {
  return { company, claim, evidenceUrls }
}

export function listXChapterClaims(
  chapter: XChapterId,
  round: Pick<XRound, 'competitors' | 'creators'>,
  company?: string,
): XChapterClaim[] {
  if (chapter === 'creators') {
    return (round.creators?.summary ?? []).map((item) => toClaim(null, item))
  }

  return round.competitors
    .filter((competitor) => company === undefined || competitor.name === company)
    .flatMap((competitor) => {
      const toCompanyClaim = (item: XSummaryItem) => toClaim(competitor.name, item)

      if (chapter === 'companies') {
        return competitor.summary.map(toCompanyClaim)
      }

      if (chapter === 'overview') {
        return competitor.summary.slice(0, 1).map(toCompanyClaim)
      }

      const references = listChapterReferences(competitor)

      return competitor.summary
        .filter((item) => findClaimChapter(item, references) === chapter)
        .map(toCompanyClaim)
    })
}
