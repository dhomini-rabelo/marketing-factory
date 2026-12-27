import type { ReactNode } from 'react'
import { XSignalOrigin, type XSignal } from '@/api/models/x-competitor'
import { XExternalLink } from '@/pages/x/components/common/x-external-link'
import { XQuote } from '@/pages/x/components/common/x-quote'
import { formatXDate } from '@/pages/x/utils/format-x-date'
import { X_SIGNAL_KIND_LABELS } from '@/pages/x/utils/x-labels'

type XSignalCardProps = {
  signal: XSignal
  owner: string
  children?: ReactNode
}

const ORIGIN_LABELS: Record<XSignalOrigin, string> = {
  [XSignalOrigin.REPLY]: 'resposta',
  [XSignalOrigin.MENTION]: 'menção',
  [XSignalOrigin.CATEGORY]: 'pedido da categoria',
  [XSignalOrigin.CREATOR_VIDEO]: 'vídeo de criador',
}

export function XSignalCard({ signal, owner, children }: XSignalCardProps) {
  return (
    <li className="grid gap-1.5 border-t border-line pt-3">
      <XQuote text={signal.quote} language={signal.language} translation={signal.quotePt} />
      <p className="text-xs text-ink-2">
        {X_SIGNAL_KIND_LABELS[signal.kind]} · {signal.date ? formatXDate(signal.date) : 'sem data'} ·{' '}
        {ORIGIN_LABELS[signal.origin]} · {owner}
      </p>
      {children}
      <p className="text-xs">
        <XExternalLink href={signal.sourceUrl}>Abrir no X</XExternalLink>
      </p>
    </li>
  )
}
