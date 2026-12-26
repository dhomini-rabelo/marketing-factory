import type { XDemoCompany } from './companies'
import { X_DEMO_MENTIONS, XDemoMentionPlan } from './mention-pool'
import {
  addDays,
  buildMetrics,
  buildPostId,
  buildProfilePostUrl,
  buildThirdPartyUrl,
  toBrand,
  XPeriod,
} from './shared'

const MENTION_GROUP = 20
const BRAND_REPLY_GROUP = 45
const RESULTS_READ = 20
const POOL_ROTATION = 7

const MENTIONS_BY_COMPANY = [36, 18, 14, 6, 10, 0]

export type XDemoMentionsInput = {
  company: XDemoCompany
  companyIndex: number
  rivals: string[]
  today: string
  period: XPeriod
  eventIds: Partial<Record<NonNullable<XDemoMentionPlan['event']>, string>>
  replierHandle: string | null
}

export function pickMentionPlans(companyIndex: number) {
  const offset = companyIndex * POOL_ROTATION

  return Array.from({ length: MENTIONS_BY_COMPANY[companyIndex] }, (_, index) => {
    const poolIndex = (offset + index) % X_DEMO_MENTIONS.length

    return { plan: X_DEMO_MENTIONS[poolIndex], poolIndex }
  })
}

export function fillBrands(text: string, company: XDemoCompany, rivals: string[]): string {
  return text
    .replaceAll('{b}', toBrand(company.name))
    .replaceAll('{r}', toBrand(rivals[0]))
    .replaceAll('{s}', toBrand(rivals[1]))
}

function findRivals(plan: XDemoMentionPlan, rivals: string[]): string[] {
  const written = [plan.text, plan.switching?.from, plan.switching?.to].join(' ')

  return ['{r}', '{s}'].flatMap((mark, index) => (written.includes(mark) ? [rivals[index]] : []))
}

export function buildMentions(input: XDemoMentionsInput) {
  const { company, companyIndex, rivals, today, eventIds, replierHandle } = input
  const fill = (text: string) => fillBrands(text, company, rivals)

  return pickMentionPlans(companyIndex).map(({ plan, poolIndex }) => {
    const publishedAt = addDays(today, -plan.ageDays)
    const replied = plan.response?.status === 'replied' ? plan.response : null
    const by = replied ? (replied.by === 'person' && replierHandle ? 'person' : 'company') : null
    const replier = by === 'person' && replierHandle ? replierHandle : company.handle

    return {
      url: buildThirdPartyUrl(buildPostId(MENTION_GROUP + companyIndex, poolIndex + 1)),
      publishedAt,
      text: fill(plan.text),
      textPt: plan.textPt ? fill(plan.textPt) : null,
      language: plan.textPt ? 'en' : 'pt',
      stance: plan.stance,
      rivals: findRivals(plan, rivals),
      speaker: {
        interest: plan.interest ?? 'none_declared',
        relation: plan.relation,
        evidence: plan.evidence ?? null,
      },
      switch: plan.switching
        ? {
            status: plan.switching.status,
            from: fill(plan.switching.from),
            to: plan.switching.to === null ? null : fill(plan.switching.to),
            reason: plan.switching.reason,
          }
        : null,
      brandResponse: {
        status: plan.response?.status ?? 'none_public',
        by,
        date: replied ? addDays(publishedAt, 1) : null,
        url: replied ? buildProfilePostUrl(replier, buildPostId(BRAND_REPLY_GROUP + companyIndex, poolIndex + 1)) : null,
        text: replied?.text ? fill(replied.text) : null,
        textPt: replied?.textPt ? fill(replied.textPt) : null,
      },
      eventId: (plan.event && eventIds[plan.event]) || null,
      metrics: buildMetrics(plan.likes),
      metricsApproximate: false,
    }
  })
}

export type XDemoMention = ReturnType<typeof buildMentions>[number]

export function buildMentionSearches({ company, companyIndex, rivals, period }: XDemoMentionsInput) {
  const brand = toBrand(company.name)
  const count = MENTIONS_BY_COMPANY[companyIndex]
  const range = (first: number, last: number) => ({
    start: period.quarters[first].start,
    end: period.quarters[last].end,
  })
  const search = (purpose: string, query: string, share: number, half = range(0, 3)) => {
    const valid = Math.round(count * share)

    return {
      purpose,
      query,
      ...half,
      status: 'done',
      resultsRead: valid === 0 ? 0 : RESULTS_READ,
      valid: Math.min(valid, RESULTS_READ),
      reachedLimit: valid >= 5,
      outcome: valid === 0 ? 'confirmed_empty' : 'found',
    }
  }

  return [
    search('handle', `@${company.handle} -from:${company.handle}`, 0.4),
    search('brand', `"${brand}" reunião`, 0.3),
    search('comparison', `"${brand}" (vs OR alternativa) "${toBrand(rivals[0])}"`, 0.2, range(0, 1)),
    search('comparison', `"${brand}" (vs OR alternative) "${toBrand(rivals[0])}"`, 0.25, range(2, 3)),
    search('complaint', `"${brand}" (cancelei OR "não funciona" OR refund)`, 0.2),
    search('switch', `"${brand}" ("migrei para" OR "switched from")`, 0.15),
    search('portuguese', `"${brand}" lang:pt`, 0.6),
  ]
}

export function buildBrandReplySearch({ company, companyIndex, period }: XDemoMentionsInput) {
  const replies = pickMentionPlans(companyIndex).filter(({ plan }) => plan.response?.status === 'replied').length

  return {
    query: `from:${company.handle} filter:replies`,
    start: period.start,
    end: period.end,
    status: 'done',
    resultsRead: replies === 0 ? 0 : RESULTS_READ,
    valid: replies,
    reachedLimit: false,
    outcome: replies === 0 ? 'confirmed_empty' : 'found',
  }
}
