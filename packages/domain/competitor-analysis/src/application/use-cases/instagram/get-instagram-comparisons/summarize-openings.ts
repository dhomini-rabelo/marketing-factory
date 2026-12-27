import { countByBrand } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/count-by-brand'
import type {
  InstagramComparisons,
  InstagramOpeningExample,
  InstagramOpeningRow,
} from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/instagram-comparisons'
import { readOpeningType } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/read-opening-type'
import type { InstagramComparablePost } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/select-comparable-posts'
import { sortByBestResult } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/sort-by-best-result'
import { InstagramOpeningType } from '@domain/competitor-analysis/enterprise/entities/instagram-post'

const MAXIMUM_EXAMPLES = 3

export function summarizeOpenings(
  posts: InstagramComparablePost[],
): InstagramComparisons['openings'] {
  const watched = posts.filter((post) => post.isWatchedVideo)
  const classified = watched.filter(
    ({ post, group }) => group !== null && readOpeningType(post) !== null,
  )

  return {
    rows: Object.values(InstagramOpeningType).flatMap((openingType) => {
      const matching = classified.filter(({ post }) => readOpeningType(post) === openingType)

      return matching.length === 0 ? [] : [buildRow(openingType, matching)]
    }),
    unclassifiedVideos: watched.length - classified.length,
  }
}

function buildRow(
  openingType: InstagramOpeningType,
  posts: InstagramComparablePost[],
): InstagramOpeningRow {
  return {
    openingType,
    brands: listCodes(posts, 'brand'),
    creators: listCodes(posts, 'creator'),
    companies: listCodes(posts, 'company'),
    byBrand: countByBrand(posts),
    examples: pickExamples(posts),
  }
}

function listCodes(
  posts: InstagramComparablePost[],
  group: InstagramComparablePost['group'],
): string[] {
  return posts.filter((post) => post.group === group).map(({ post }) => post.code)
}

function pickExamples(posts: InstagramComparablePost[]): InstagramOpeningExample[] {
  return sortByBestResult(posts)
    .flatMap(({ post: { code, link, account, facts } }) =>
      facts.firstSentence === null
        ? []
        : [{ code, link, account, firstSentence: facts.firstSentence }],
    )
    .slice(0, MAXIMUM_EXAMPLES)
}
