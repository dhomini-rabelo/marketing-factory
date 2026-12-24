import type { XCompetitor } from '@/api/models/x'
import type { XIndicator } from '@/api/models/x-indicators'
import { buildXCompetitorKey } from '@/pages/x/utils/x-competitor-keys'

export type XReferenceAccount = {
  name: string
  followers: number
  isApproximate: boolean
  postsSample: number
}

export const X_REFERENCE_ACCOUNTS = 2

export const X_BASELINE_METRICS = [
  { name: 'medianInteractions', label: 'Interações por post (mediana)' },
  { name: 'medianViews', label: 'Views por post (mediana)' },
  { name: 'postsPerWeek', label: 'Posts por semana' },
] as const

export function listXReferenceAccounts(
  competitors: XCompetitor[],
  indicators: XIndicator[],
): XReferenceAccount[] {
  return competitors
    .flatMap(({ name, profile }) => {
      const median = indicators.find(
        (item) => item.key === buildXCompetitorKey(name, 'medianInteractions'),
      )

      if (profile.followers === null || !median || median.value === null) {
        return []
      }

      const { followers, countsApproximate: isApproximate } = profile
      return [{ name, followers, isApproximate, postsSample: median.sample }]
    })
    .sort((first, second) => first.followers - second.followers)
    .slice(0, X_REFERENCE_ACCOUNTS)
}
