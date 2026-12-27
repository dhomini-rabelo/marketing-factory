import type { ReactNode } from 'react'
import { cn } from '@/layout/utils/styles'
import type { XCompetitor } from '@/api/models/x'
import { XBrandResponseStatus, XSpeakerInterest, type XMention } from '@/api/models/x-competitor'
import { XExternalLink } from '@/pages/x/components/common/x-external-link'
import { XMetricList } from '@/pages/x/components/common/x-metric-list'
import { XQuote } from '@/pages/x/components/common/x-quote'
import { useXNavigation } from '@/pages/x/contexts/x-navigation-context'
import { useXFocusTarget } from '@/pages/x/hooks/use-x-focus-target'
import { formatXDate } from '@/pages/x/utils/format-x-date'
import { buildXPostFocusKey } from '@/pages/x/utils/x-focus-key'
import {
  getXBrandResponseLabel,
  getXInterestLabel,
  getXSwitchLabel,
  X_RELATION_LABELS,
  X_SIGNAL_KIND_LABELS,
  X_STANCE_LABELS,
} from '@/pages/x/utils/x-labels'
import { listXMentionSignals } from '@/pages/x/utils/x-mention-groups'

type XMentionCardProps = {
  mention: XMention
  competitor: Pick<XCompetitor, 'name' | 'collectedAt' | 'signals'>
  showsCompany?: boolean
  isFocusTarget?: boolean
  children?: ReactNode
}

export function XMentionCard({
  mention,
  competitor,
  showsCompany = false,
  isFocusTarget = true,
  children,
}: XMentionCardProps) {
  const { focusTarget } = useXNavigation()
  const isOtherCompany =
    Boolean(focusTarget?.companyName) && focusTarget?.companyName !== competitor.name
  const focusKey = isFocusTarget && !isOtherCompany ? buildXPostFocusKey(mention.url) : ''
  const { ref } = useXFocusTarget<HTMLLIElement>(focusKey)
  const { speaker, brandResponse } = mention
  const relation = speaker && X_RELATION_LABELS[speaker.relation]
  const signals = listXMentionSignals(competitor.signals, mention)
  const seals = [
    {
      text: getXInterestLabel(speaker),
      isAttention: speaker !== null && speaker.interest !== XSpeakerInterest.NONE_DECLARED,
    },
    relation ? { text: relation, isAttention: false } : null,
    {
      text: getXBrandResponseLabel(brandResponse, competitor.collectedAt),
      isAttention: brandResponse?.status === XBrandResponseStatus.NONE_PUBLIC,
    },
    mention.switch ? { text: getXSwitchLabel(mention.switch), isAttention: false } : null,
  ].filter((seal) => seal !== null)

  return (
    <li
      ref={ref}
      className="grid content-start gap-2 rounded-3 bg-card px-3.5 py-3 shadow-1 [overflow-wrap:anywhere]"
    >
      <p className="text-xs text-ink-2">
        {showsCompany && <strong className="text-ink">{competitor.name} · </strong>}
        Tom: {X_STANCE_LABELS[mention.stance]} · {formatXDate(mention.publishedAt)}
        {mention.rivals.length > 0 && ` · cita ${mention.rivals.join(', ')}`}
      </p>
      <XQuote text={mention.text} language={mention.language} translation={mention.textPt} />
      <XMetricList metrics={mention.metrics} isApproximate={mention.metricsApproximate} />
      <ul aria-label="Selos" className="flex flex-wrap gap-1.5">
        {seals.map(({ text, isAttention }) => (
          <li
            key={text}
            className={cn(
              'rounded-full border border-line px-2 py-0.5 text-xs',
              isAttention ? 'text-attention' : 'text-ink-2',
            )}
          >
            {text}
          </li>
        ))}
      </ul>
      {speaker?.evidence && (
        <p className="text-xs text-ink-2">Sinal do interesse: {speaker.evidence}</p>
      )}
      {signals.length > 0 && (
        <ul aria-label="Sinais" className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-ink-2">
          {signals.map((signal) => (
            <li key={signal.id}>
              Tipo de sinal: {X_SIGNAL_KIND_LABELS[signal.kind]} · {signal.topic}
            </li>
          ))}
        </ul>
      )}
      {children}
      <p className="text-xs">
        <XExternalLink href={mention.url}>Abrir no X</XExternalLink>
      </p>
    </li>
  )
}
