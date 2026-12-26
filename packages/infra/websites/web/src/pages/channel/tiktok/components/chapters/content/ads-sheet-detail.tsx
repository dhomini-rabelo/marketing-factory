import type { ReactNode } from 'react'
import type { TiktokHypothesis } from '@/api/models/tiktok-round-data'
import { AdsResult } from '@/pages/channel/tiktok/components/chapters/content/ads-result'
import { quoteOpening } from '@/pages/channel/tiktok/components/chapters/content/quote-opening'
import { EvidenceView } from '@/pages/channel/tiktok/components/shared/evidence-view'
import { KindChip } from '@/pages/channel/tiktok/components/shared/kind-chip'
import type { AnnotatedItem } from '@/pages/channel/tiktok/utils/annotated-items'
import { readListed } from '@/pages/channel/tiktok/utils/round-values'

function Hypothesis({ claim }: { claim: TiktokHypothesis }) {
  return (
    <>
      {claim.text} <KindChip kind={claim.kind} />
    </>
  )
}

export function AdsSheetDetail({ item }: { item: AnnotatedItem }) {
  const { sheet } = item
  const isAd = item.source === 'ad'
  const fields: [string, ReactNode][] = [
    ['Tema', <Hypothesis claim={sheet.theme} />],
    ['Dor', <Hypothesis claim={sheet.pain} />],
    ['Promessa', <Hypothesis claim={sheet.promise} />],
    ['Chamada', readListed(item.callToAction)],
    ['Formato', readListed(sheet.mediaFormat)],
    ['Tipo', sheet.videoType === null ? 'não se aplica' : readListed(sheet.videoType)],
    ['Tom', readListed(sheet.tone)],
    ['Humor', sheet.humor],
    ['Quem fala', readListed(sheet.speaker)],
    ['Produto nos 3 primeiros segundos', sheet.productEarly],
    [isAd ? 'Resultado' : 'Visualizações', <AdsResult item={item} isDetailed />],
  ]

  return (
    <div className="grid gap-2 py-1.5">
      <p className="text-[13px] leading-snug">
        <span className="text-ink-3">Abertura: </span>
        <b>{quoteOpening(item.opening)}</b>
      </p>
      <p className="leading-snug">
        <span className="text-ink-3">Texto na tela: </span>
        {sheet.onScreenText ? `“${sheet.onScreenText}”` : 'sem texto na tela'}
      </p>
      <p className="leading-snug">
        <span className="text-ink-3">Do que fala: </span>
        {sheet.about}
      </p>
      <dl className="grid grid-cols-[82px_minmax(0,1fr)_82px_minmax(0,1fr)] gap-x-2 gap-y-1 leading-snug">
        {fields.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-ink-3">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <EvidenceView
        evidence={item.evidence}
        linkLabel={isAd ? 'ver anúncio (pode ter saído do ar)' : 'ver vídeo (pode ter saído do ar)'}
      />
    </div>
  )
}
