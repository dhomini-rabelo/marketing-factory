import type { TiktokPost } from '@/api/models/tiktok-round-data'
import { CompetitorsThemeRow } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-theme-row'
import {
  describeLeadingGroup,
  describeNoGroups,
  describeUnclassified,
  GROUP_TEXTS,
} from '@/pages/channel/tiktok/components/chapters/competitors/utils/describe-groups'
import { DataTable } from '@/pages/channel/tiktok/components/data-table'
import { FindingLine } from '@/pages/channel/tiktok/components/shared/finding-line'
import { groupPosts, type PostGroupField } from '@/pages/channel/tiktok/utils/post-groups'

type CompetitorsThemesProps = { posts: TiktokPost[]; field: PostGroupField }

export function CompetitorsThemes({ posts, field }: CompetitorsThemesProps) {
  const { groups, unclassifiedTotal } = groupPosts(posts, field)
  const texts = GROUP_TEXTS[field]
  const finding = describeLeadingGroup(groups, field)
  const columns = [
    { label: texts.column },
    { label: 'Vídeos', width: 90 },
    { label: 'Mediana de views', width: 160 },
    { label: 'Exemplo', width: 120 },
  ]

  if (groups.length === 0) {
    return (
      <p className="text-[12.5px] font-semibold text-attention">
        {describeNoGroups(posts.length, field)}
      </p>
    )
  }

  return (
    <div className="grid gap-2">
      {finding && <FindingLine>{finding}</FindingLine>}
      <div className="rounded-3 bg-card px-4 pb-1 pt-3 shadow-1">
        <DataTable label={texts.table} columns={columns}>
          {groups.map((group) => (
            <CompetitorsThemeRow key={group.label} group={group} readTotal={posts.length} />
          ))}
        </DataTable>
      </div>
      <p className="text-[12px] text-ink-3">{texts.note}</p>
      {unclassifiedTotal > 0 && (
        <p className="text-[12px] text-ink-3">{describeUnclassified(unclassifiedTotal, field)}</p>
      )}
    </div>
  )
}
