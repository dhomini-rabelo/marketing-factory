const POSTS_PER_COMPETITOR = 375
const POSTS_OUTSIDE_COMPETITORS = 684
const POSTS_PER_DAY = 300

export const X_COLLECT_RISK = 'Ir devagar não garante que o X não bloqueie ou suspenda a conta.'

export function countXCollectDays(competitorsCount: number): number {
  const posts = POSTS_PER_COMPETITOR * (competitorsCount - 1) + POSTS_OUTSIDE_COMPETITORS
  return Math.ceil(posts / POSTS_PER_DAY)
}

export function describeXCollectTime(competitorNames: string[]): string {
  const days = countXCollectDays(competitorNames.length)
  return `Primeiro o piloto: só ${competitorNames[0]}, 2 dias. Depois, até ${days} dias, com até ${POSTS_PER_DAY} posts por dia.`
}
