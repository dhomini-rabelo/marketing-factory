import { cn } from '@/layout/utils/styles'
import {
  X_EMPTY_CARD_CLASS_NAME,
  X_TABLE_HEAD_CELL_CLASS_NAME,
} from '@/pages/x/components/competitor/x-table-class-names'
import { XTableCard } from '@/pages/x/components/common/x-table-card'
import type { XCompetitor } from '@/api/models/x'
import { XStage } from '@/api/models/x'
import { XReason } from '@/pages/x/components/common/x-reason'
import { XGroupRow } from '@/pages/x/components/competitor/performance/x-group-row'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { X_LOAD_FAILED } from '@/pages/x/utils/format-x-number'
import {
  getXYieldScale,
  listXGroupRows,
  X_GROUP_COLUMNS,
  X_GROUP_CUTS,
  XGroupCut,
} from '@/pages/x/utils/x-groups'

type XGroupTableProps = {
  competitor: XCompetitor
  cut: XGroupCut
}

export function XGroupTable({ competitor, cut }: XGroupTableProps) {
  const { indicators } = useXRound()

  if (!indicators) {
    return <p className={X_EMPTY_CARD_CLASS_NAME}>{X_LOAD_FAILED}</p>
  }

  const rows = listXGroupRows(competitor, cut, indicators)

  if (rows.length === 0) {
    const stage = competitor.stages[XStage.RECENT]

    return <XReason field="groups" stage={stage} limits={competitor.limits} isCard />
  }

  const scale = getXYieldScale(rows)

  return (
    <XTableCard>
      <div className="overflow-x-auto">
      <table className="w-full text-[12.5px] max-sm:block">
        <thead className="max-sm:sr-only">
          <tr className="text-left">
            <th scope="col" className={cn(X_TABLE_HEAD_CELL_CLASS_NAME, 'pl-3.5')}>
              {X_GROUP_CUTS[cut].label}
            </th>
            {X_GROUP_COLUMNS.map(({ measure, label }) => (
              <th key={measure} scope="col" className={cn(X_TABLE_HEAD_CELL_CLASS_NAME, 'px-2.5')}>
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="max-sm:block">
          {rows.map((row) => (
            <XGroupRow key={row.keyPrefix} row={row} scale={scale} />
          ))}
        </tbody>
      </table>
      </div>
    </XTableCard>
  )
}
