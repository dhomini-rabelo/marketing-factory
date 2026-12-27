import { calculateTypicalTimesNormal } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/calculate-typical-times-normal'
import type {
  InstagramComparisons,
  InstagramSubjectGap,
  InstagramSubjectMissing,
} from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/instagram-comparisons'
import { isInstagramWholeTopic } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/instagram-topic-names'
import type { InstagramComparablePost } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/select-comparable-posts'
import { normalizeInstagramSubject } from '@domain/competitor-analysis/application/utils/normalize-instagram-subject'
import {
  InstagramCommentKind,
  type InstagramCommentReading,
} from '@domain/competitor-analysis/enterprise/entities/instagram-comment-reading'
import type { InstagramExternalPage } from '@domain/competitor-analysis/enterprise/entities/instagram-external-page'

const MINIMUM_MENTIONS = 5
const MINIMUM_SOURCES = 2
const MINIMUM_CLASSIFIED_POSTS = 20
const MAXIMUM_OFFER_PERCENT = 5
const MAXIMUM_CLOSEST_SUBJECTS = 5

const DEMAND_COMMENT_KINDS: readonly InstagramCommentKind[] = [
  InstagramCommentKind.QUESTION,
  InstagramCommentKind.USAGE,
  InstagramCommentKind.OBJECTION,
]

type SubjectSource = InstagramSubjectGap['sources'][number]

type SubjectMention = SubjectSource & { subject: string }

type Library = { posts: InstagramComparablePost[]; classifiedPosts: number }

export function findSubjectGaps({
  posts,
  readings,
  pages,
}: {
  posts: InstagramComparablePost[]
  readings: InstagramCommentReading[]
  pages: InstagramExternalPage[]
}): Omit<InstagramComparisons['subjects'], 'crowded' | 'crowdedCoverage'> {
  const libraryPosts = posts.filter(({ isInLibrary }) => isInLibrary)
  const library: Library = {
    posts: libraryPosts,
    classifiedPosts: libraryPosts.filter(
      ({ post }) => post.claudeReading.narrowSubjects !== null,
    ).length,
  }
  const candidates = [...groupBySubject(readDemand(readings, pages))]
    .filter(([subject]) => !isInstagramWholeTopic(subject))
    .map(([subject, mentions]) => buildGap(subject, mentions, library))
    .sort(compareByProximity)
  const gaps = candidates.filter(({ missing }) => missing.length === 0)

  return {
    names: listSubjectNames(posts, readings, pages),
    libraryPosts: library.posts.length,
    classifiedPosts: library.classifiedPosts,
    gaps,
    closest: gaps.length > 0 ? [] : candidates.slice(0, MAXIMUM_CLOSEST_SUBJECTS),
  }
}

function readDemand(
  readings: InstagramCommentReading[],
  pages: InstagramExternalPage[],
): SubjectMention[] {
  const fromComments = readings.flatMap(({ code, comments }) =>
    (comments ?? [])
      .filter(({ kind }) => DEMAND_COMMENT_KINDS.includes(kind))
      .map(({ subject }) => ({ subject, kind: 'post' as const, reference: code, mentions: 1 })),
  )
  const fromFacts = pages.flatMap(({ url, facts }) =>
    facts
      .filter(({ isSelfDeclared }) => !isSelfDeclared)
      .map(({ subject, subjectMentions }) => ({
        subject,
        kind: 'page' as const,
        reference: url,
        mentions: subjectMentions ?? 1,
      })),
  )

  return [...fromComments, ...fromFacts].flatMap(({ subject, ...mention }) => {
    const name = normalizeInstagramSubject(subject ?? '')

    return name ? [{ ...mention, subject: name }] : []
  })
}

function groupBySubject(mentions: SubjectMention[]): Map<string, SubjectSource[]> {
  const subjects = new Map<string, Map<string, SubjectSource>>()

  for (const { subject, ...mention } of mentions) {
    const sources = subjects.get(subject) ?? new Map<string, SubjectSource>()
    const counted = sources.get(mention.reference)?.mentions ?? 0

    sources.set(mention.reference, { ...mention, mentions: counted + mention.mentions })
    subjects.set(subject, sources)
  }

  return new Map(
    [...subjects].map(([subject, sources]) => [
      subject,
      [...sources.values()].sort(
        (left, right) =>
          right.mentions - left.mentions || left.reference.localeCompare(right.reference),
      ),
    ]),
  )
}

function buildGap(
  subject: string,
  sources: SubjectSource[],
  library: Library,
): InstagramSubjectGap {
  const offer = library.posts.filter(({ post }) =>
    post.claudeReading.narrowSubjects?.includes(subject),
  )
  const mentions = sources.reduce((total, source) => total + source.mentions, 0)
  const accounts = offer.flatMap(({ post }) => (post.account === null ? [] : [post.account]))

  return {
    subject,
    mentions,
    sources,
    offer: offer.map(({ post }) => post.code),
    handledBy: [...new Set(accounts)],
    typicalTimesNormal: calculateTypicalTimesNormal(offer),
    missing: listMissing({
      mentions,
      sources: sources.length,
      offer: offer.length,
      library,
    }),
  }
}

function listMissing({
  mentions,
  sources,
  offer,
  library,
}: {
  mentions: number
  sources: number
  offer: number
  library: Library
}): InstagramSubjectMissing[] {
  const missing: InstagramSubjectMissing[] = []
  const unclassifiedPosts = library.posts.length - library.classifiedPosts

  if (mentions < MINIMUM_MENTIONS) {
    missing.push('mentions')
  }

  if (sources < MINIMUM_SOURCES) {
    missing.push('sources')
  }

  if (exceedsMaximumOffer(offer, library)) {
    missing.push('offer-too-large')
  } else if (
    library.classifiedPosts < MINIMUM_CLASSIFIED_POSTS ||
    exceedsMaximumOffer(offer + unclassifiedPosts, library)
  ) {
    missing.push('offer-not-measured')
  }

  return missing
}

function exceedsMaximumOffer(offer: number, library: Library): boolean {
  return offer * 100 > library.posts.length * MAXIMUM_OFFER_PERCENT
}

function compareByProximity(left: InstagramSubjectGap, right: InstagramSubjectGap): number {
  return (
    left.missing.length - right.missing.length ||
    right.mentions - left.mentions ||
    right.sources.length - left.sources.length ||
    left.subject.localeCompare(right.subject)
  )
}

function listSubjectNames(
  posts: InstagramComparablePost[],
  readings: InstagramCommentReading[],
  pages: InstagramExternalPage[],
): string[] {
  const used = [
    ...posts.flatMap(({ post }) => post.claudeReading.narrowSubjects ?? []),
    ...readings.flatMap(({ comments }) => (comments ?? []).map(({ subject }) => subject)),
    ...pages.flatMap(({ facts }) => facts.map(({ subject }) => subject)),
  ]
  const names = used.map((subject) => normalizeInstagramSubject(subject ?? '')).filter(Boolean)

  return [...new Set(names)].sort((left, right) => left.localeCompare(right))
}
