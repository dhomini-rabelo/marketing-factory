import { cn } from '@/layout/utils/styles'
import { TIMELINE_COLUMNS_CLASS_NAME } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-timeline-class-names'
import { CompetitorsTimelineRow } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-timeline-row'
import { describePartialWeeks } from '@/pages/channel/tiktok/components/chapters/competitors/utils/describe-partial-weeks'
import { describeRecentPosts } from '@/pages/channel/tiktok/components/chapters/competitors/utils/describe-recent-posts'
import {
  findHighestWeek,
  listTimelineRows,
} from '@/pages/channel/tiktok/components/chapters/competitors/utils/timeline-rows'
import { FindingLine } from '@/pages/channel/tiktok/components/shared/finding-line'
import { ReadNote } from '@/pages/channel/tiktok/components/shared/read-note'
import type { BrandReading } from '@/pages/channel/tiktok/utils/brand-readings'
import { formatCount } from '@/pages/channel/tiktok/utils/number-format'

export function CompetitorsTimeline({ brands }: { brands: BrandReading[] }) {
  const rows = listTimelineRows(brands)
  const highestCount = findHighestWeek(rows)
  const recentPosts = describeRecentPosts(brands)
  const partialWeeks = describePartialWeeks(rows)

  return (
    <>
      {recentPosts && <FindingLine>{recentPosts}</FindingLine>}
      <div className="grid gap-2 rounded-3 bg-card p-4 shadow-1">
        <p className="text-[12px] text-ink-3">
          Cada barra é uma semana.
          {highestCount > 0 &&
            ` Todas as marcas usam a mesma escala: a barra mais alta vale ${formatCount(highestCount, 'vídeo', 'vídeos')}.`}
        </p>
        <ul aria-label="Vídeos por semana" className="grid gap-2">
          {rows.map((row) => (
            <CompetitorsTimelineRow key={row.brand.key} row={row} highestCount={highestCount} />
          ))}
        </ul>
        <p className={cn(TIMELINE_COLUMNS_CLASS_NAME, 'text-[11px] text-ink-3')}>
          <span />
          <span className="flex justify-between">
            <span>há 52 semanas</span>
            <span>véspera da leitura</span>
          </span>
        </p>
        {partialWeeks && <p className="text-[12px] text-ink-3">{partialWeeks}</p>}
      </div>
      <ReadNote readDays={brands.flatMap(({ measured }) => measured?.reading.readDay ?? [])}>
        só os vídeos carregados. “Não carregado” quer dizer que a página não mostrou vídeos tão
        antigos: não é zero.
      </ReadNote>
    </>
  )
}
