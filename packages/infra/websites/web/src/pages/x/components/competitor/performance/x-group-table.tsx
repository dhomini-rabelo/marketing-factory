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
    return <p className="text-ink-2">{X_LOAD_FAILED}</p>
  }

  const rows = listXGroupRows(competitor, cut, indicators)

  if (rows.length === 0) {
    const stage = competitor.stages[XStage.RECENT]

    return <XReason field="groups" stage={stage} limits={competitor.limits} />
  }

  const scale = getXYieldScale(rows)

  return (
    <div className="overflow-x-auto rounded-2 bg-card shadow-1">
      <table className="w-full text-[13px] max-sm:block">
        <thead className="max-sm:sr-only">
          <tr className="text-left text-xs text-ink-2">
            <th scope="col" className="px-3.5 py-2">
              {X_GROUP_CUTS[cut].label}
            </th>
            {X_GROUP_COLUMNS.map(({ measure, label }) => (
              <th key={measure} scope="col" className="px-2.5 py-2">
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
  )
}
