import type { CompetitorsChapter } from '@/api/models/youtube-research-chapters'
import { PromiseCard } from '@/pages/youtube/components/chapters/competitors/promise-card'
import { NOT_FOUND_TEXT } from '@/layout/utils/research/research-labels'
import { PROMISE_REACH_TITLES } from '@/pages/youtube/utils/study-labels'

type Promises = CompetitorsChapter['promises']

const REACHES: Promises[number]['reach'][] = ['all', 'several', 'one', 'none']

export function PromiseMap({ promises }: { promises: Promises }) {
  if (promises.length === 0) {
    return (
      <p className="rounded-3 bg-card p-3 text-[12.5px] font-semibold text-attention shadow-1">
        Mapa de promessas: {NOT_FOUND_TEXT}
      </p>
    )
  }

  const groups = REACHES.map((reach) => ({ reach, promises: promises.filter((promise) => promise.reach === reach) })).filter(
    (group) => group.promises.length > 0,
  )

  return (
    <div role="group" aria-label="Mapa de promessas" className="grid grid-cols-[minmax(0,1fr)] gap-3 lg:grid-cols-[repeat(2,minmax(0,1fr))]">
      {groups.map((group) => (
        <PromiseCard key={group.reach} title={PROMISE_REACH_TITLES[group.reach]} promises={group.promises} />
      ))}
    </div>
  )
}
