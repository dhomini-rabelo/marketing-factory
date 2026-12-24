import { XIndicatorValue } from '@/pages/x/components/common/x-indicator-value'
import { XAudienceCell } from '@/pages/x/components/overview/x-audience-cell'
import {
  X_AUDIENCE_CELL_CLASS_NAME,
  X_AUDIENCE_TOPIC_CLASS_NAME,
} from '@/pages/x/components/overview/x-audience-class-names'
import { XAudienceNotCollected } from '@/pages/x/components/overview/x-audience-not-collected'
import { buildXAudienceTotalKey, type XAudienceColumn } from '@/pages/x/utils/x-audience'

type XAudienceRowProps = {
  topic: string
  columns: XAudienceColumn[]
  maximum: number
}

export function XAudienceRow({ topic, columns, maximum }: XAudienceRowProps) {
  return (
    <tr className="border-t border-line">
      <th scope="row" className={X_AUDIENCE_TOPIC_CLASS_NAME}>
        {topic}
      </th>
      {columns.map(({ name, signalsCount }) => (
        <td key={name} className={X_AUDIENCE_CELL_CLASS_NAME}>
          {signalsCount === null ? (
            <XAudienceNotCollected />
          ) : (
            <XAudienceCell topic={topic} competitorName={name} maximum={maximum} />
          )}
        </td>
      ))}
      <td className={X_AUDIENCE_CELL_CLASS_NAME}>
        <span className="block text-center text-[13px] font-bold">
          <XIndicatorValue indicatorKey={buildXAudienceTotalKey(topic)} />
        </span>
      </td>
    </tr>
  )
}
