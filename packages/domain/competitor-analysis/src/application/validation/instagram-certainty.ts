import { CompetitorAnalysisErrorCode } from '@domain/competitor-analysis/application/errors/competitor-analysis-error-code'
import { normalizeInstagramHandle } from '@domain/competitor-analysis/application/utils/normalize-instagram-handle'
import {
  findInstagramFact,
  InstagramCollectionMaterial,
} from '@domain/competitor-analysis/application/validation/instagram-sources'
import {
  InstagramCertaintyLevel,
  InstagramSources,
} from '@domain/competitor-analysis/enterprise/entities/instagram-answer'
import {
  InstagramExternalFact,
  InstagramExternalPage,
  InstagramExternalPageKind,
} from '@domain/competitor-analysis/enterprise/entities/instagram-external-page'
import type { FieldIssue } from '@domain/projects'

const OFFICIAL_PAGE_KINDS = [
  InstagramExternalPageKind.BRAND_SITE,
  InstagramExternalPageKind.OFFICIAL_RULE,
]
const UNKNOWN_ACCOUNT_OWNER = 'unknown-account'

export function checkCertainty(input: {
  field: string
  level: InstagramCertaintyLevel
  sources: InstagramSources
  material: InstagramCollectionMaterial
}): FieldIssue | null {
  const isLow = input.level === InstagramCertaintyLevel.LOW

  if (isLow || hasOnlyOfficialPages(input.sources, input.material)) {
    return null
  }

  const hasOneOwner = new Set(listSourceOwners(input.sources, input.material)).size === 1

  return hasOneOwner
    ? { field: input.field, code: CompetitorAnalysisErrorCode.CERTAINTY_ABOVE_SOURCES }
    : null
}

export function listSourceOwners(
  sources: InstagramSources,
  material: InstagramCollectionMaterial,
): string[] {
  const postCodes = [...sources.posts, ...sources.comments.map((comment) => comment.postCode)]
  const accounts = [
    ...postCodes.flatMap((code) =>
      material.posts.filter((post) => post.code === code).map((post) => post.account),
    ),
    ...sources.profiles,
    ...sources.creators,
  ]

  return [
    ...accounts.map((account) => readAccountOwner(account, material)),
    ...sources.facts.flatMap((factId) => {
      const found = findInstagramFact(material, factId)

      return found === null ? [] : [readPageOwner(found.page, found.fact)]
    }),
  ]
}

function hasOnlyOfficialPages(
  sources: InstagramSources,
  material: InstagramCollectionMaterial,
): boolean {
  const otherSources = [
    ...sources.posts,
    ...sources.creators,
    ...sources.profiles,
    ...sources.comments,
  ]
  const isOnlyFacts = sources.facts.length > 0 && otherSources.length === 0

  return (
    isOnlyFacts &&
    sources.facts.every((factId) => {
      const found = findInstagramFact(material, factId)

      return found !== null && OFFICIAL_PAGE_KINDS.includes(found.page.kind)
    })
  )
}

function readAccountOwner(account: string | null, material: InstagramCollectionMaterial): string {
  if (account === null) {
    return UNKNOWN_ACCOUNT_OWNER
  }

  const handle = normalizeInstagramHandle(account)
  const competitorId = material.profiles.find((profile) => profile.handle === handle)?.competitorId

  return competitorId ? `competitor:${competitorId.toValue()}` : `account:${handle}`
}

function readPageOwner(page: InstagramExternalPage, fact: InstagramExternalFact): string {
  if (fact.brand) {
    return `competitor:${fact.brand.competitorId}`
  }

  if (page.publisher) {
    return `publisher:${page.publisher.trim().toLowerCase()}`
  }

  return `domain:${new URL(page.url).hostname.replace(/^www\./, '')}`
}
