import { type XMention, XMentionStance } from '@/api/models/x-competitor'
import { XIndicatorValue } from '@/pages/x/components/common/x-indicator-value'
import { buildXCompetitorKey } from '@/pages/x/utils/x-competitor-keys'
import { X_STANCE_LABELS } from '@/pages/x/utils/x-labels'
import { countXRivals } from '@/pages/x/utils/x-mentions'

type XMentionSummaryProps = {
  competitorName: string
  mentions: XMention[]
}

export function XMentionSummary({ competitorName, mentions }: XMentionSummaryProps) {
  const rivals = countXRivals(mentions)

  return (
    <div className="grid gap-2">
      <dl aria-label="Menções por tom" className="flex flex-wrap gap-x-5 gap-y-1.5">
        {Object.values(XMentionStance).map((stance) => (
          <div key={stance}>
            <dt className="text-xs text-ink-2">{X_STANCE_LABELS[stance]}</dt>
            <dd className="font-bold">
              <XIndicatorValue
                indicatorKey={buildXCompetitorKey(competitorName, `mentions/stance/${stance}`)}
              />
            </dd>
          </div>
        ))}
      </dl>
      <p>
        Rivais citados:{' '}
        {rivals.map(({ rival, count }) => `${rival} (${count})`).join(', ') || 'nenhum'}
      </p>
    </div>
  )
}
