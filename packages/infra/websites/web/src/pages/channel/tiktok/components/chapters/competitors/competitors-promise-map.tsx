import { TiktokPromiseReach } from '@/api/models/tiktok-round-data'
import { CompetitorsPromiseCard } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-promise-card'
import { describeOpenedPages } from '@/pages/channel/tiktok/components/chapters/competitors/utils/brands'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'

const CARDS = [
  { reach: TiktokPromiseReach.ALL, title: 'Todos prometem' },
  { reach: TiktokPromiseReach.SEVERAL, title: 'Vários prometem' },
  { reach: TiktokPromiseReach.ONLY_ONE, title: 'Só um promete' },
  { reach: TiktokPromiseReach.NONE, title: 'Não achado em nenhum' },
]

export function CompetitorsPromiseMap() {
  const { round } = useTiktokRound()
  const { competitors: study, web } = round.data

  return (
    <div className="grid grid-cols-2 gap-3">
      {CARDS.map(({ reach, title }) => (
        <CompetitorsPromiseCard
          key={reach}
          title={title}
          note={reach === TiktokPromiseReach.NONE ? describeOpenedPages(web.pages) : undefined}
          promises={study.promises.filter((row) => row.reach === reach)}
        />
      ))}
    </div>
  )
}
