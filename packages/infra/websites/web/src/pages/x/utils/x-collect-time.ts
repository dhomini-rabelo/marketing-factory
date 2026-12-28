import { type XRoundMissing, type XRoundSummary, XStage, XStageStatus } from '@/api/models/x'
import { type XPromptChoice, XPromptKind } from '@/layout/utils/prompts/build-x-prompt'

const POSTS_PER_STAGE: Record<XStage, number> = {
  [XStage.RECENT]: 40,
  [XStage.BEST]: 60,
  [XStage.INSIDE]: 18,
  [XStage.CONVERSATIONS]: 42,
  [XStage.MENTIONS]: 60,
  [XStage.REPUTATION]: 140,
  [XStage.PEOPLE]: 195,
}
const POSTS_PER_COMPETITOR = Object.values(POSTS_PER_STAGE).reduce((total, posts) => total + posts, 0)
const CATEGORY_POSTS = 160
const CREATORS_POSTS = 328
const POSTS_PER_DAY = 300

export function countXCollectDays(competitorsCount: number): number {
  const posts = POSTS_PER_COMPETITOR * competitorsCount + CATEGORY_POSTS + CREATORS_POSTS
  return Math.ceil(posts / POSTS_PER_DAY)
}

export function countXMissingCollectDays({ competitors, category, creators }: XRoundMissing): number {
  const competitorPosts = competitors
    .flatMap(({ stages }) =>
      Object.values(XStage).filter((stage) => stages?.[stage] !== XStageStatus.DONE),
    )
    .reduce((total, stage) => total + POSTS_PER_STAGE[stage], 0)
  const posts =
    competitorPosts + (category ? CATEGORY_POSTS : 0) + (creators ? CREATORS_POSTS : 0)
  return Math.ceil(posts / POSTS_PER_DAY)
}

export function describeXCollectTime(competitorNames: string[]): string {
  const days = countXCollectDays(competitorNames.length)
  return `Primeiro o piloto: só ${competitorNames[0]}, 2 dias. Depois, até ${days} dias, com até ${POSTS_PER_DAY} posts por dia.`
}

export function describeXPromptTime({
  rounds,
  choice,
  competitorNames,
}: {
  rounds: XRoundSummary[]
  choice: XPromptChoice
  competitorNames: string[]
}): string | null {
  if (competitorNames.length === 0) {
    return null
  }

  if (choice.kind === XPromptKind.START) {
    return choice.pilot
      ? describeXCollectTime(competitorNames)
      : `Até ${countXCollectDays(competitorNames.length)} dias, com até ${POSTS_PER_DAY} posts por dia.`
  }

  const round = rounds.find(({ id }) => id === choice.roundId)
  return round ? describeXMissingTime(countXMissingCollectDays(round.missing)) : null
}

function describeXMissingTime(days: number): string | null {
  if (days === 0) {
    return null
  }

  return days === 1 ? 'Falta até 1 dia de coleta.' : `Faltam até ${days} dias de coleta.`
}
