import type { YoutubeCompetitor } from '@/api/models/youtube-research'
import { OfficialVideoCard } from '@/pages/youtube/components/chapters/content/official-video-card'
import type { VideoGroup } from '@/pages/youtube/utils/competitor-videos'

type OfficialVideoGroupProps = {
  group: VideoGroup
  competitors: YoutubeCompetitor[]
}

const GROUP_TITLES: Record<VideoGroup, { title: string; note: string }> = {
  outliers: {
    title: 'Acima do normal',
    note: 'ao menos 10 vezes a mediana do canal e 10 vezes os inscritos · possível divulgação paga, sem prova',
  },
  everyday: { title: 'O que rende no dia a dia', note: 'os mais vistos, sem os acima do normal' },
}

export function OfficialVideoGroup({ group, competitors }: OfficialVideoGroupProps) {
  const { title, note } = GROUP_TITLES[group]

  return (
    <div role="group" aria-label={title} className="grid grid-cols-[minmax(0,1fr)] gap-2 rounded-3 bg-card p-3 shadow-1">
      <header className="flex flex-wrap items-baseline gap-x-2">
        <h4 className="text-[13px] font-bold">{title}</h4>
        <p className="text-[12px] text-ink-3">{note}</p>
      </header>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(260px,100%),1fr))] gap-3">
        {competitors.map((competitor) => (
          <OfficialVideoCard key={competitor.name} group={group} competitor={competitor} />
        ))}
      </div>
    </div>
  )
}
