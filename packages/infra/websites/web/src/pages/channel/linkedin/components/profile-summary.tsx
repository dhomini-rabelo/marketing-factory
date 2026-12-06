import type { ReactNode } from 'react'
import { OverviewSection } from '@/pages/seo/components/overview/overview-section'
import { FORMAT_LABELS, NOT_SHOWN, formatDecimal, formatMetric, type CompetitorStats } from '@/pages/channel/linkedin/utils/calculos'
import type { LinkedinCompetitorHttp } from '@/api/models/linkedin-competitor'

type SummaryCardProps = {
  label: string
  value: ReactNode
  hint: string
}

function SummaryCard({ label, value, hint }: SummaryCardProps) {
  return (
    <div className="rounded-2 border border-line p-3.5">
      <span className="text-[11.5px] font-bold text-ink-3">{label}</span>
      <b className="mt-0.5 block font-brand text-[24px] font-extrabold leading-tight tracking-[-0.02em]">{value}</b>
      <span className="text-[12px] text-ink-3">{hint}</span>
    </div>
  )
}

type ProfileSummaryProps = {
  data: LinkedinCompetitorHttp
  stats: CompetitorStats
}

export function ProfileSummary({ data, stats }: ProfileSummaryProps) {
  const excludedCount = data.posts.length - stats.authorialPosts.length
  const share = stats.averageShareOfFollowers

  return (
    <OverviewSection position={1} title="Resumo da página" note="números calculados dos posts lidos nos últimos 90 dias">
      <div className="grid grid-cols-5 gap-3 px-5 pb-5 pt-1">
        <SummaryCard label="Seguidores" value={formatMetric(data.followers)} hint="da página de empresa" />
        <SummaryCard
          label="Posts autorais"
          value={stats.authorialPosts.length}
          hint={`${excludedCount} fora da conta (fixado ou repost)`}
        />
        <SummaryCard
          label="Posts por semana"
          value={`${stats.isPostsPerWeekMinimum ? 'ao menos ' : ''}${formatDecimal(stats.postsPerWeek)}`}
          hint="média da janela de 90 dias"
        />
        <SummaryCard
          label="Formato dominante"
          value={stats.dominantFormat ? FORMAT_LABELS[stats.dominantFormat] : NOT_SHOWN}
          hint={`${stats.formats[0]?.count ?? 0} de ${stats.authorialPosts.length} posts`}
        />
        <SummaryCard
          label="Reações por post"
          value={stats.averageReactions === null ? NOT_SHOWN : formatMetric(Math.round(stats.averageReactions))}
          hint={share === null ? 'sem dado de seguidores' : `${formatDecimal(share)}% dos seguidores`}
        />
      </div>
    </OverviewSection>
  )
}
