import { type XCompetitor, XStage, XStageStatus } from '@/api/models/x'
import { XCoverageStatus } from '@/api/models/x-competitor'

const MINIMUM_POSTS_TO_COMPARE = 3

const CONFIRMED_COVERAGE = [XCoverageStatus.DONE, XCoverageStatus.CONFIRMED_EMPTY]

export function describeXStoppedAccount(competitor: XCompetitor): string | null {
  const { name, profile, coverage, stages, posts, collectedAt } = competitor
  const isYearRead =
    [XStage.RECENT, XStage.BEST].every((stage) => stages[stage] === XStageStatus.DONE) &&
    coverage.length > 0 &&
    coverage.every(({ status }) => CONFIRMED_COVERAGE.includes(status))

  if (!isYearRead) {
    return null
  }

  const since = new Date(collectedAt)
  since.setUTCFullYear(since.getUTCFullYear() - 1)
  const count = posts.filter(
    (post) => !post.isRepost && Date.parse(post.publishedAt) >= since.getTime(),
  ).length

  if (count >= MINIMUM_POSTS_TO_COMPARE) {
    return null
  }

  const account = profile.handle ? `@${profile.handle}` : name

  return `${account} publicou ${count} ${count === 1 ? 'vez' : 'vezes'} em 12 meses. Não há base para dizer o que rende.`
}
