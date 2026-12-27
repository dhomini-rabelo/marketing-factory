import { type XCompetitor, XStage, XStageStatus } from '@/api/models/x'
import { findXSearchFailure, XSearchFailure } from '@/pages/x/utils/x-chapter-gaps'
import { hasXPeople } from '@/pages/x/utils/x-people'

function isChecked(competitor: XCompetitor, stages: XStage[], fields: string[]): boolean {
  return (
    stages.every((stage) => competitor.stages[stage] === XStageStatus.DONE) &&
    !competitor.limits.missing.some((item) => fields.includes(item.field))
  )
}

function formatLabel(label: string, count: number, isZeroChecked: boolean): string {
  return count > 0 || isZeroChecked ? `${label} (${count})` : label
}

export function buildXCompanyPartLabels(competitor: XCompetitor) {
  const { mentions, mentionSearches, representatives, events, posts } = competitor
  const isMentionSearchFailed =
    findXSearchFailure(mentionSearches) === XSearchFailure.FAILED

  return {
    mentions: formatLabel(
      'O que falam',
      mentions.length,
      !isMentionSearchFailed && isChecked(competitor, [XStage.MENTIONS], ['mentions']),
    ),
    people: formatLabel(
      'Pessoas',
      representatives.length,
      hasXPeople(competitor) ||
        isChecked(competitor, [XStage.PEOPLE], ['representatives']),
    ),
    moments: formatLabel(
      'Momentos',
      events.length,
      isChecked(competitor, [XStage.REPUTATION], ['events']),
    ),
    allPosts: formatLabel(
      'Todos os posts',
      posts.length,
      isChecked(competitor, [XStage.RECENT, XStage.BEST], ['posts', 'recent']),
    ),
  }
}
