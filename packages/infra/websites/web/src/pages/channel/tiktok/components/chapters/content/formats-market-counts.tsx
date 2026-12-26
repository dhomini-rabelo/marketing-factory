import type { TiktokNotCollected } from '@/api/models/tiktok-round-data'
import { listFormatGaps } from '@/pages/channel/tiktok/components/chapters/content/formats-gaps'
import { TallyList } from '@/pages/channel/tiktok/components/shared/tally-list'
import type { AnnotatedItem } from '@/pages/channel/tiktok/utils/annotated-items'
import { tallySheets } from '@/pages/channel/tiktok/utils/tally-sheets'

type FormatsMarketCountsProps = {
  items: AnnotatedItem[]
  notCollected: TiktokNotCollected[]
}

export function FormatsMarketCounts({ items, notCollected }: FormatsMarketCountsProps) {
  const formats = tallySheets(items, 'mediaFormat')
  const videoTypes = tallySheets(items, 'videoType')
  const hasOnlyStills = items.length > 0 && videoTypes.total === 0

  return (
    <>
      <TallyList title="Formato" tally={formats} options={{ flagsTooFew: true }} />
      {listFormatGaps(formats, notCollected).map((gap) => (
        <p key={gap.format} className="border-t border-line pt-1.5 text-[12px]">
          <b>{gap.format}</b> <span className="italic text-attention">{gap.reason}</span>
        </p>
      ))}
      {hasOnlyStills ? (
        <p className="border-t border-line pt-1.5 text-[12px] italic text-attention">
          Tipo de vídeo: nenhum vídeo entre os itens anotados
        </p>
      ) : (
        <TallyList title="Tipo de vídeo" tally={videoTypes} options={{ flagsTooFew: true }} />
      )}
    </>
  )
}
